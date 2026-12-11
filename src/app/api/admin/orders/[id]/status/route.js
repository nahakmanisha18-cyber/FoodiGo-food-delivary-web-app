import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { requireAdmin } from "@/lib/requireAdmin";
import Order from "@/lib/model/order";
import { createNotification } from "@/lib/createNotification";

export const runtime = "nodejs";

const statusNotifications = {
    placed: {
        title: "Order Confirmed",
        message: "Your FoodiGo order has been confirmed.",
        type: "order",
    },
    preparing: {
        title: "Order Is Being Prepared",
        message: "Your delicious food is being prepared.",
        type: "order",
    },
    out_for_delivery: {
        title: "Order Is Out for Delivery",
        message: "Your FoodiGo order is on its way.",
        type: "delivery",
    },
    delivered: {
        title: "Order Delivered",
        message: "Your FoodiGo order has been delivered successfully. Enjoy your meal!",
        type: "delivery",
    },
    cancelled: {
        title: "Order Cancelled",
        message: "Your FoodiGo order has been cancelled.",
        type: "cancellation",
    },
};

export async function PATCH(request, { params }) {
    try {
        await dbConnect();
        const admin = await requireAdmin(request);
        if (admin.error) {
            return NextResponse.json(
                { success: false, message: admin.error },
                { status: admin.status }
            );
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid order." },
                { status: 400 }
            );
        }

        const body = await request.json();
        const orderStatus = body?.orderStatus;
        if (!statusNotifications[orderStatus]) {
            return NextResponse.json(
                { success: false, message: "Invalid order status." },
                { status: 400 }
            );
        }

        const order = await Order.findById(id);
        if (!order) {
            return NextResponse.json(
                { success: false, message: "Order not found." },
                { status: 404 }
            );
        }
        if (order.orderStatus === orderStatus) {
            return NextResponse.json({
                success: true,
                message: "Order status was unchanged.",
                orderStatus: order.orderStatus,
            });
        }

        order.orderStatus = orderStatus;
        await order.save();

        const details = statusNotifications[orderStatus];
        try {
            await createNotification({
                userId: order.user,
                orderId: order._id,
                ...details,
                eventKey: `order-status-${orderStatus}:${order._id}`,
            });
        } catch (notificationError) {
            console.error("Order status notification failed:", notificationError);
        }

        return NextResponse.json({
            success: true,
            message: "Order status updated.",
            orderStatus: order.orderStatus,
        });
    } catch (error) {
        console.error("Update Order Status Error:", error);
        return NextResponse.json(
            { success: false, message: "Could not update order status." },
            { status: 500 }
        );
    }
}
