import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import "@/lib/model/category";
import Order from "@/lib/model/order";
import Product from "@/lib/model/product";
import User from "@/lib/model/user";
import { verifyToken } from "@/lib/verifyToken";

export const runtime = "nodejs";

const ORDER_STATUSES = [
    "pending_payment",
    "placed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
];
const ACTIVE_ORDER_STATUSES = [
    "pending_payment",
    "placed",
    "preparing",
    "out_for_delivery",
];
const LOW_STOCK_THRESHOLD = 5;

const getPeriodRange = (period) => {
    const days = period === "30d" ? 30 : 7;
    const end = new Date();

    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - days + 1);
    start.setUTCHours(0, 0, 0, 0);

    const previousStart = new Date(start);
    previousStart.setUTCDate(previousStart.getUTCDate() - days);
    const previousEnd = new Date(end);
    previousEnd.setUTCDate(previousEnd.getUTCDate() - days);

    return { days, start, end, previousStart, previousEnd };
};

const getUtcDateKey = (date) => date.toISOString().slice(0, 10);

const buildDateSeries = (start, days, values) => {
    const byDate = new Map(values.map((item) => [item._id, item]));
    return Array.from({ length: days }, (_, index) => {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + index);
        const key = getUtcDateKey(date);
        return {
            date: key,
            value: Number(byDate.get(key)?.value) || 0,
            count: Number(byDate.get(key)?.count) || 0,
        };
    });
};

const paidRevenueMatch = {
    paymentStatus: "paid",
    paidAt: { $type: "date" },
};

const createOrderFacets = (range) => [
    {
        $facet: {
            summary: [
                {
                    $group: {
                        _id: null,
                        totalOrders: { $sum: 1 },
                        pendingOrders: {
                            $sum: {
                                $cond: [
                                    { $in: ["$orderStatus", ACTIVE_ORDER_STATUSES] },
                                    1,
                                    0,
                                ],
                            },
                        },
                        deliveredOrders: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$orderStatus", "delivered"] },
                                    1,
                                    0,
                                ],
                            },
                        },
                        totalRevenue: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$paymentStatus", "paid"] },
                                            { $eq: [{ $type: "$paidAt" }, "date"] },
                                        ],
                                    },
                                    { $ifNull: ["$totalAmount", 0] },
                                    0,
                                ],
                            },
                        },
                    },
                },
            ],
            statuses: [
                { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
            ],
            revenueSeries: [
                { $match: { ...paidRevenueMatch, paidAt: { $gte: range.start, $lte: range.end } } },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$paidAt",
                                timezone: "UTC",
                            },
                        },
                        value: { $sum: { $ifNull: ["$totalAmount", 0] } },
                    },
                },
                { $sort: { _id: 1 } },
            ],
            previousRevenue: [
                {
                    $match: {
                        ...paidRevenueMatch,
                        paidAt: {
                            $gte: range.previousStart,
                            $lte: range.previousEnd,
                        },
                    },
                },
                {
                    $group: {
                        _id: null,
                        value: { $sum: { $ifNull: ["$totalAmount", 0] } },
                    },
                },
            ],
            recentOrders: [
                { $sort: { createdAt: -1, _id: -1 } },
                { $limit: 8 },
                {
                    $lookup: {
                        from: User.collection.name,
                        let: { customerId: "$user" },
                        pipeline: [
                            { $match: { $expr: { $eq: ["$_id", "$$customerId"] } } },
                            { $project: { _id: 0, fullName: 1 } },
                        ],
                        as: "customer",
                    },
                },
                {
                    $project: {
                        _id: 1,
                        customerName: {
                            $ifNull: [
                                { $arrayElemAt: ["$customer.fullName", 0] },
                                { $ifNull: ["$deliveryAddress.fullName", "Customer"] },
                            ],
                        },
                        createdAt: 1,
                        totalAmount: 1,
                        paymentMethod: 1,
                        paymentStatus: 1,
                        razorpayPaymentStatus: 1,
                        orderStatus: 1,
                        items: {
                            $map: {
                                input: { $ifNull: ["$items", []] },
                                as: "item",
                                in: {
                                    productName: "$$item.productName",
                                    quantity: "$$item.quantity",
                                    unitPrice: "$$item.unitPrice",
                                    totalPrice: "$$item.totalPrice",
                                    selectedVariant: "$$item.selectedVariant.name",
                                    selectedAddOns: {
                                        $map: {
                                            input: { $ifNull: ["$$item.selectedAddOns", []] },
                                            as: "extra",
                                            in: "$$extra.name",
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            ],
            topProducts: [
                { $match: { orderStatus: "delivered" } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: "$items.product",
                        unitsSold: { $sum: "$items.quantity" },
                        revenueGenerated: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$paymentStatus", "paid"] },
                                            { $eq: [{ $type: "$paidAt" }, "date"] },
                                        ],
                                    },
                                    { $ifNull: ["$items.totalPrice", 0] },
                                    0,
                                ],
                            },
                        },
                    },
                },
                { $sort: { unitsSold: -1, _id: 1 } },
                { $limit: 5 },
            ],
        },
    },
];

export async function GET(request) {
    try {
        const tokenUser = await verifyToken(request);
        const adminId = tokenUser?.id || tokenUser?._id || tokenUser?.userId;
        if (!adminId || !mongoose.Types.ObjectId.isValid(adminId)) {
            return NextResponse.json(
                { success: false, message: "Authentication required." },
                { status: 401 }
            );
        }

        const period = request.nextUrl.searchParams.get("period") || "7d";
        if (!["7d", "30d"].includes(period)) {
            return NextResponse.json(
                { success: false, message: "Select a valid dashboard date range." },
                { status: 400 }
            );
        }

        await dbConnect();
        const admin = await User.findById(adminId)
            .select("role isActive isBlocked")
            .lean();
        if (
            !admin ||
            admin.role !== "admin" ||
            admin.isActive === false ||
            admin.isBlocked
        ) {
            return NextResponse.json(
                { success: false, message: "Only active admins can view this dashboard." },
                { status: 403 }
            );
        }

        const range = getPeriodRange(period);
        const [orderFacets, customerFacets, productFacets] =
            await Promise.all([
                Order.aggregate(createOrderFacets(range)),
                User.aggregate([
                    {
                        $facet: {
                            summary: [
                                { $match: { role: "user" } },
                                {
                                    $group: {
                                        _id: null,
                                        totalCustomers: { $sum: 1 },
                                        activeCustomers: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $and: [
                                                            { $ne: ["$isActive", false] },
                                                            { $ne: ["$isBlocked", true] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                        blockedCustomers: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $or: [
                                                            { $eq: ["$isActive", false] },
                                                            { $eq: ["$isBlocked", true] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                        newCustomers: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $and: [
                                                            { $gte: ["$createdAt", range.start] },
                                                            { $lte: ["$createdAt", range.end] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                    },
                                },
                            ],
                            growth: [
                                {
                                    $match: {
                                        role: "user",
                                        createdAt: { $gte: range.start, $lte: range.end },
                                    },
                                },
                                {
                                    $group: {
                                        _id: {
                                            $dateToString: {
                                                format: "%Y-%m-%d",
                                                date: "$createdAt",
                                                timezone: "UTC",
                                            },
                                        },
                                        count: { $sum: 1 },
                                    },
                                },
                                { $sort: { _id: 1 } },
                            ],
                        },
                    },
                ]),
                Product.aggregate([
                    {
                        $facet: {
                            summary: [
                                {
                                    $group: {
                                        _id: null,
                                        totalProducts: { $sum: 1 },
                                        activeProducts: {
                                            $sum: {
                                                $cond: [{ $eq: ["$status", "active"] }, 1, 0],
                                            },
                                        },
                                        availableProducts: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $and: [
                                                            { $eq: ["$status", "active"] },
                                                            { $eq: ["$isAvailable", true] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                        unavailableProducts: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $or: [
                                                            { $eq: ["$status", "inactive"] },
                                                            { $eq: ["$isAvailable", false] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                        lowStockProducts: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $and: [
                                                            { $eq: ["$status", "active"] },
                                                            { $isNumber: "$stockQuantity" },
                                                            { $gt: ["$stockQuantity", 0] },
                                                            { $lte: ["$stockQuantity", LOW_STOCK_THRESHOLD] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                        outOfStockProducts: {
                                            $sum: {
                                                $cond: [
                                                    {
                                                        $and: [
                                                            { $eq: ["$status", "active"] },
                                                            { $isNumber: "$stockQuantity" },
                                                            { $lte: ["$stockQuantity", 0] },
                                                        ],
                                                    },
                                                    1,
                                                    0,
                                                ],
                                            },
                                        },
                                    },
                                },
                            ],
                            lowStock: [
                                {
                                    $match: {
                                        status: "active",
                                        stockQuantity: {
                                            $type: "number",
                                            $lte: LOW_STOCK_THRESHOLD,
                                        },
                                    },
                                },
                                { $sort: { stockQuantity: 1, name: 1 } },
                                { $limit: 6 },
                                {
                                    $project: {
                                        name: 1,
                                        image: 1,
                                        stockQuantity: 1,
                                        isAvailable: 1,
                                    },
                                },
                            ],
                        },
                    },
                ]),
            ]);

        const orders = orderFacets[0] || {};
        const customers = customerFacets[0] || {};
        const products = productFacets[0] || {};
        const orderSummary = orders.summary?.[0] || {};
        const customerSummary = customers.summary?.[0] || {};
        const productSummary = products.summary?.[0] || {};
        const statuses = new Map(
            (orders.statuses || []).map((item) => [item._id, item.count])
        );
        const lowStockProducts = (products.lowStock || []).map((product) => ({
            id: String(product._id),
            name: product.name,
            image: product.image || "",
            stockQuantity: Number(product.stockQuantity),
            isAvailable: product.isAvailable === true,
        }));
        const topProductRows = orders.topProducts || [];
        const topProductIds = topProductRows.map((item) => item._id);
        const topProductDocuments = topProductIds.length
            ? await Product.find({ _id: { $in: topProductIds } })
                .select("name image category")
                .populate("category", "name")
                .lean()
            : [];
        const topProductById = new Map(
            topProductDocuments.map((product) => [String(product._id), product])
        );
        const topProducts = topProductRows.flatMap((row) => {
            const product = topProductById.get(String(row._id));
            if (!product) return [];
            return [{
                id: String(product._id),
                name: product.name,
                image: product.image || "",
                category: product.category?.name || "Uncategorized",
                unitsSold: Number(row.unitsSold) || 0,
                revenueGenerated: Number(row.revenueGenerated) || 0,
            }];
        });
        const recentOrders = (orders.recentOrders || []).map((order) => ({
            id: String(order._id),
            customerName: order.customerName || "Customer",
            createdAt: order.createdAt?.toISOString?.() || order.createdAt,
            totalAmount: Number(order.totalAmount) || 0,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            razorpayPaymentStatus: order.razorpayPaymentStatus || "",
            orderStatus: order.orderStatus,
            items: (order.items || []).map((item) => ({
                productName: item.productName || "Product",
                quantity: Number(item.quantity) || 0,
                unitPrice: Number(item.unitPrice) || 0,
                totalPrice: Number(item.totalPrice) || 0,
                selectedVariant: item.selectedVariant || "",
                selectedAddOns: Array.isArray(item.selectedAddOns)
                    ? item.selectedAddOns
                    : [],
            })),
        }));

        const { days, start, end, previousStart, previousEnd } = range;
        const previousRevenue =
            Number(orders.previousRevenue?.[0]?.value) || 0;
        const revenueSeries = buildDateSeries(
            start,
            days,
            orders.revenueSeries || []
        );
        const customerGrowth = buildDateSeries(
            start,
            days,
            customers.growth || []
        );
        const totalRevenue = Number(orderSummary.totalRevenue) || 0;
        const periodRevenue = revenueSeries.reduce(
            (total, day) => total + day.value,
            0
        );

        return NextResponse.json({
            success: true,
            dashboard: {
                period,
                dateRange: {
                    start: start.toISOString(),
                    end: end.toISOString(),
                    previousStart: previousStart.toISOString(),
                    previousEnd: previousEnd.toISOString(),
                },
                stats: {
                    totalRevenue,
                    totalOrders: Number(orderSummary.totalOrders) || 0,
                    totalCustomers: Number(customerSummary.totalCustomers) || 0,
                    newCustomers: Number(customerSummary.newCustomers) || 0,
                    activeCustomers: Number(customerSummary.activeCustomers) || 0,
                    blockedCustomers: Number(customerSummary.blockedCustomers) || 0,
                    totalProducts: Number(productSummary.totalProducts) || 0,
                    activeProducts: Number(productSummary.activeProducts) || 0,
                    pendingOrders: Number(orderSummary.pendingOrders) || 0,
                    deliveredOrders: Number(orderSummary.deliveredOrders) || 0,
                    lowStockProducts:
                        Number(productSummary.lowStockProducts) || 0,
                    outOfStockProducts:
                        Number(productSummary.outOfStockProducts) || 0,
                    availableProducts:
                        Number(productSummary.availableProducts) || 0,
                    unavailableProducts:
                        Number(productSummary.unavailableProducts) || 0,
                },
                revenue: {
                    periodRevenue,
                    previousRevenue,
                    revenueSeries,
                },
                orderStatuses: ORDER_STATUSES.map((status) => ({
                    status,
                    count: Number(statuses.get(status)) || 0,
                })),
                customerGrowth,
                recentOrders,
                topProducts,
                lowStockProducts,
                lowStockThreshold: LOW_STOCK_THRESHOLD,
            },
        });
    } catch (error) {
        console.error("Admin Dashboard Error:", error?.message || error);
        return NextResponse.json(
            { success: false, message: "Could not load dashboard data." },
            { status: 500 }
        );
    }
}
