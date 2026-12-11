import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Order from "@/lib/model/order";
import {
    buildOrderSnapshot,
    CheckoutError,
    clearOrderedItemsFromCart,
    getAuthenticatedCheckoutUser,
    serializeOrder,
    validateCheckoutRequestId,
} from "@/lib/orderCheckout";
import { createNotification } from "@/lib/createNotification";

export const runtime = "nodejs";

const errorResponse = (error) => {
    if (error instanceof CheckoutError) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: error.status }
        );
    }

    console.error("Create COD Order Error:", error?.message || error);
    return NextResponse.json(
        { success: false, message: "Could not place the COD order." },
        { status: 500 }
    );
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

        if (order) {
            if (order.paymentMethod !== "cod") {
                throw new CheckoutError(
                    "This checkout request was already used for online payment.",
                    409
                );
            }
            if (String(order.deliveryAddressId) !== String(body.addressId)) {
                throw new CheckoutError(
                    "The delivery address changed. Start a new checkout.",
                    409
                );
            }
            await clearOrderedItemsFromCart(order);
            try {
                await createNotification({
                    userId: order.user,
                    orderId: order._id,
                    title: "Order Placed Successfully",
                    message: "Your FoodiGo order has been placed with Cash on Delivery.",
                    type: "order",
                    eventKey: `cod-order-placed:${order._id}`,
                });
            } catch (notificationError) {
                console.error("COD order notification failed:", notificationError);
            }
            return NextResponse.json({
                success: true,
                message: "COD order already placed.",
                order: serializeOrder(order),
            });
        }

        const pendingOnlineOrder = await Order.findOne({
            user: user._id,
            paymentMethod: "razorpay",
            paymentStatus: "pending",
            orderStatus: "pending_payment",
        });
        if (pendingOnlineOrder) {
            throw new CheckoutError(
                "An online payment is still pending. Reconcile or complete it before placing a COD order.",
                409
            );
        }

        const snapshot = await buildOrderSnapshot(user, body.addressId);
        try {
            order = await Order.create({
                ...snapshot,
                user: user._id,
                checkoutRequestId,
                paymentMethod: "cod",
                paymentStatus: "pending",
                orderStatus: "placed",
                currency: "INR",
            });
        } catch (error) {
            if (error?.code !== 11000) throw error;
            order = await Order.findOne({
                user: user._id,
                $or: [
                    { checkoutRequestId },
                    { checkoutFingerprint: snapshot.checkoutFingerprint },
                ],
            });
            if (
                order?.paymentMethod !== "cod" ||
                String(order.deliveryAddressId) !== String(body.addressId)
            ) {
                throw new CheckoutError(
                    "This cart has already been submitted with different checkout details.",
                    409
                );
            }
        }

        await clearOrderedItemsFromCart(order);
        try {
            await createNotification({
                userId: order.user,
                orderId: order._id,
                title: "Order Placed Successfully",
                message: "Your FoodiGo order has been placed with Cash on Delivery.",
                type: "order",
                eventKey: `cod-order-placed:${order._id}`,
            });
        } catch (notificationError) {
            console.error("COD order notification failed:", notificationError);
        }
        return NextResponse.json(
            {
                success: true,
                message: "Your COD order has been placed.",
                order: serializeOrder(order),
            },
            { status: 201 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}
