import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Order from "@/lib/model/order";
import {
    buildOrderSnapshot,
    CheckoutError,
    getAuthenticatedCheckoutUser,
    serializeOrder,
    validateCheckoutRequestId,
} from "@/lib/orderCheckout";
import {
    getRazorpayClient,
    reconcileRazorpayOrder,
} from "@/lib/razorpayServer";

export const runtime = "nodejs";

const errorResponse = (error) => {
    if (error instanceof CheckoutError) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: error.status }
        );
    }

    console.error("Create Razorpay Order Error:", error?.message || error);
    return NextResponse.json(
        { success: false, message: "Could not create the payment order." },
        { status: 500 }
    );
};

const findProviderOrderByReceipt = async (client, order) => {
    const response = await client.orders.all({
        receipt: String(order._id),
        count: 10,
    });
    const matches = (response.items || []).filter(
        (item) => item.receipt === String(order._id)
    );

    if (matches.length > 1) {
        throw new CheckoutError(
            "Payment order creation needs support review.",
            409
        );
    }
    if (!matches.length) return null;

    const providerOrder = matches[0];
    if (
        Number(providerOrder.amount) !== Number(order.totalAmountPaise) ||
        String(providerOrder.currency).toUpperCase() !== "INR" ||
        providerOrder.notes?.internal_order_id !== String(order._id) ||
        providerOrder.notes?.customer_id !== String(order.user)
    ) {
        throw new CheckoutError(
            "Saved payment details do not match the Razorpay order.",
            409
        );
    }
    return providerOrder;
};

const ensureRazorpayOrder = async (client, order) => {
    if (order.razorpayOrderId) return order;

    if (
        order.razorpayOrderCreationLeaseUntil &&
        order.razorpayOrderCreationLeaseUntil > new Date()
    ) {
        throw new CheckoutError(
            "Your payment session is being prepared. Please try again shortly.",
            409
        );
    }

    if (
        order.razorpayOrderStatus === "unknown" ||
        order.razorpayOrderStatus === "creating"
    ) {
        const recoveredOrder = await findProviderOrderByReceipt(client, order);
        if (recoveredOrder) {
            const attachedOrder = await Order.findOneAndUpdate(
                { _id: order._id, razorpayOrderId: { $exists: false } },
                {
                    $set: {
                        razorpayOrderId: recoveredOrder.id,
                        razorpayOrderStatus: "created",
                    },
                    $unset: { razorpayOrderCreationLeaseUntil: 1 },
                },
                { new: true }
            );
            if (attachedOrder) return attachedOrder;
            const latestOrder = await Order.findById(order._id);
            if (latestOrder?.razorpayOrderId) return latestOrder;
            throw new CheckoutError(
                "Could not recover the Razorpay order reference.",
                503
            );
        }
    }

    const now = new Date();
    const leaseUntil = new Date(now.getTime() + 60_000);
    const claimedOrder = await Order.findOneAndUpdate(
        {
            _id: order._id,
            paymentStatus: "pending",
            orderStatus: "pending_payment",
            razorpayOrderId: { $exists: false },
            $or: [
                { razorpayOrderCreationLeaseUntil: null },
                { razorpayOrderCreationLeaseUntil: { $exists: false } },
                { razorpayOrderCreationLeaseUntil: { $lt: now } },
            ],
        },
        {
            $set: {
                razorpayOrderStatus: "creating",
                razorpayOrderCreationLeaseUntil: leaseUntil,
            },
        },
        { new: true }
    );

    if (!claimedOrder) {
        const latestOrder = await Order.findById(order._id);
        if (latestOrder?.razorpayOrderId) return latestOrder;
        throw new CheckoutError(
            "Your payment session is being prepared. Please try again shortly.",
            409
        );
    }

    let providerOrder;
    try {
        providerOrder = await client.orders.create({
            amount: claimedOrder.totalAmountPaise,
            currency: "INR",
            receipt: String(claimedOrder._id),
            notes: {
                internal_order_id: String(claimedOrder._id),
                customer_id: String(claimedOrder.user),
            },
        });
    } catch (error) {
        await Order.updateOne(
            { _id: claimedOrder._id, razorpayOrderCreationLeaseUntil: leaseUntil },
            {
                $set: { razorpayOrderStatus: "unknown" },
                $unset: { razorpayOrderCreationLeaseUntil: 1 },
            }
        );
        console.error("Razorpay order request failed:", error?.message || error);
        throw new CheckoutError(
            "Razorpay could not confirm the payment session. Retry to safely check its status.",
            502
        );
    }

    if (
        !providerOrder?.id ||
        Number(providerOrder.amount) !== claimedOrder.totalAmountPaise ||
        String(providerOrder.currency).toUpperCase() !== "INR"
    ) {
        await Order.updateOne(
            { _id: claimedOrder._id, razorpayOrderCreationLeaseUntil: leaseUntil },
            {
                $set: { razorpayOrderStatus: "unknown" },
                $unset: { razorpayOrderCreationLeaseUntil: 1 },
            }
        );
        throw new CheckoutError(
            "Razorpay returned an invalid payment order. Please contact support.",
            502
        );
    }

    const savedOrder = await Order.findOneAndUpdate(
        {
            _id: claimedOrder._id,
            razorpayOrderId: { $exists: false },
            razorpayOrderCreationLeaseUntil: leaseUntil,
        },
        {
            $set: {
                razorpayOrderId: providerOrder.id,
                razorpayOrderStatus: "created",
            },
            $unset: { razorpayOrderCreationLeaseUntil: 1 },
        },
        { new: true }
    );
    if (!savedOrder) {
        const latestOrder = await Order.findById(claimedOrder._id);
        if (latestOrder?.razorpayOrderId === providerOrder.id) return latestOrder;
        throw new CheckoutError(
            "Could not save the Razorpay order reference. Retry to reconcile payment status.",
            503
        );
    }
    return savedOrder;
};

export async function POST(request) {
    try {
        let body;
        try {
            body = await request.json();
        } catch {
            throw new CheckoutError("Invalid request body.");
        }

        const checkoutRequestId = validateCheckoutRequestId(
            body?.checkoutRequestId
        );
        if (!mongoose.Types.ObjectId.isValid(body?.addressId)) {
            throw new CheckoutError("Select a valid delivery address.");
        }

        await dbConnect();
        const user = await getAuthenticatedCheckoutUser(request);
        let order = await Order.findOne({
            user: user._id,
            checkoutRequestId,
        });

        if (order && order.paymentMethod !== "razorpay") {
            throw new CheckoutError(
                "This checkout request was already used for another payment method.",
                409
            );
        }
        if (order?.paymentStatus === "paid") {
            return NextResponse.json({
                success: true,
                alreadyPaid: true,
                order: serializeOrder(order),
            });
        }
        if (!order) {
            order = await Order.findOne({
                user: user._id,
                paymentMethod: "razorpay",
                paymentStatus: "pending",
                orderStatus: "pending_payment",
            });
        }

        let reconciliation = null;
        if (
            order?.razorpayOrderId &&
            order.paymentStatus === "pending" &&
            order.orderStatus === "pending_payment"
        ) {
            reconciliation = await reconcileRazorpayOrder(order);
            if (reconciliation.status === "paid") {
                return NextResponse.json({
                    success: true,
                    alreadyPaid: true,
                    order: serializeOrder(reconciliation.order),
                });
            }
            if (reconciliation.status !== "retryable") {
                throw new CheckoutError(
                    reconciliation.message ||
                        "Payment status must be reconciled before retrying.",
                    409
                );
            }
        }

        if (
            order &&
            String(order.deliveryAddressId) !== String(body.addressId)
        ) {
            throw new CheckoutError(
                "The delivery address changed. Reconcile the existing payment before starting a new checkout.",
                409
            );
        }

        const snapshot = await buildOrderSnapshot(user, body.addressId);
        if (
            order &&
            order.checkoutSnapshotHash !== snapshot.checkoutSnapshotHash
        ) {
            const reconciliation = await reconcileRazorpayOrder(order);
            if (reconciliation.status === "paid") {
                return NextResponse.json({
                    success: true,
                    alreadyPaid: true,
                    order: serializeOrder(reconciliation.order),
                });
            }
            if (reconciliation.status !== "retryable") {
                throw new CheckoutError(
                    reconciliation.message ||
                        "Payment status must be reconciled before changing your cart.",
                    409
                );
            }
            throw new CheckoutError(
                "Your cart, prices, or address changed after this payment was started. Restore the original checkout before retrying.",
                409
            );
        }

        if (!order) {
            try {
                order = await Order.create({
                    ...snapshot,
                    user: user._id,
                    checkoutRequestId,
                    paymentMethod: "razorpay",
                    paymentStatus: "pending",
                    orderStatus: "pending_payment",
                    currency: "INR",
                    razorpayOrderStatus: "not_created",
                });
            } catch (error) {
                if (error?.code !== 11000) throw error;
                order = await Order.findOne({
                    user: user._id,
                    paymentMethod: "razorpay",
                    paymentStatus: "pending",
                    orderStatus: "pending_payment",
                });
                if (!order) {
                    const existingFingerprintOrder = await Order.findOne({
                        user: user._id,
                        checkoutFingerprint: snapshot.checkoutFingerprint,
                    });
                    if (existingFingerprintOrder) {
                        throw new CheckoutError(
                            "This cart has already been submitted. Review your order history.",
                            409
                        );
                    }
                    throw error;
                }
            }
        }

        if (
            order.paymentStatus === "paid" &&
            order.paymentMethod === "razorpay"
        ) {
            return NextResponse.json({
                success: true,
                alreadyPaid: true,
                order: serializeOrder(order),
            });
        }
        if (
            order.paymentMethod !== "razorpay" ||
            order.orderStatus !== "pending_payment"
        ) {
            throw new CheckoutError(
                "This order is not awaiting Razorpay payment.",
                409
            );
        }

        const client = getRazorpayClient();
        if (order.razorpayOrderId && !reconciliation) {
            reconciliation = await reconcileRazorpayOrder(order);
            if (reconciliation.status === "paid") {
                return NextResponse.json({
                    success: true,
                    alreadyPaid: true,
                    order: serializeOrder(reconciliation.order),
                });
            }
            if (reconciliation.status !== "retryable") {
                throw new CheckoutError(
                    reconciliation.message ||
                        "Payment status must be reconciled before retrying.",
                    409
                );
            }
        }

        order = await ensureRazorpayOrder(client, order);
        if (!reconciliation) {
            reconciliation = await reconcileRazorpayOrder(order);
            if (reconciliation.status === "paid") {
                return NextResponse.json({
                    success: true,
                    alreadyPaid: true,
                    order: serializeOrder(reconciliation.order),
                });
            }
            if (reconciliation.status !== "retryable") {
                throw new CheckoutError(
                    reconciliation.message ||
                        "Payment status must be reconciled before retrying.",
                    409
                );
            }
        }
        return NextResponse.json(
            {
                success: true,
                alreadyPaid: false,
                orderId: String(order._id),
                razorpayOrderId: order.razorpayOrderId,
                keyId: process.env.RAZORPAY_KEY_ID,
                amountPaise: order.totalAmountPaise,
                currency: "INR",
                order: serializeOrder(order),
            },
            { status: 200 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}
