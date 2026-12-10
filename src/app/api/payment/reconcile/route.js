import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Order from "@/lib/model/order";
import {
    CheckoutError,
    getAuthenticatedCheckoutUser,
    serializeOrder,
} from "@/lib/orderCheckout";
import { reconcileRazorpayOrder } from "@/lib/razorpayServer";

export const runtime = "nodejs";

const errorResponse = (error) => {
    if (error instanceof CheckoutError) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: error.status }
        );
    }

    console.error("Reconcile Razorpay Payment Error:", error?.message || error);
    return NextResponse.json(
        {
            success: false,
            message:
                "Razorpay status could not be confirmed. Do not retry until status is checked again.",
        },
        { status: 502 }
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
        if (!mongoose.Types.ObjectId.isValid(body?.orderId)) {
            throw new CheckoutError("Invalid order reference.");
        }

        await dbConnect();
        const user = await getAuthenticatedCheckoutUser(request);
        const order = await Order.findOne({
            _id: body.orderId,
            user: user._id,
            paymentMethod: "razorpay",
        });
        if (!order) {
            throw new CheckoutError("Order not found.", 404);
        }
        if (order.paymentStatus === "paid") {
            return NextResponse.json({
                success: true,
                status: "paid",
                canRetry: false,
                order: serializeOrder(order),
            });
        }

        const reconciliation = await reconcileRazorpayOrder(order);
        if (reconciliation.status === "paid") {
            return NextResponse.json({
                success: true,
                status: "paid",
                canRetry: false,
                order: serializeOrder(reconciliation.order),
            });
        }
        if (reconciliation.status === "review") {
            throw new CheckoutError(
                reconciliation.message ||
                    "Payment needs support review before retrying.",
                409
            );
        }

        return NextResponse.json(
            {
                success: true,
                status: reconciliation.status,
                canRetry: reconciliation.canRetry,
                message: reconciliation.message,
            },
            { status: reconciliation.status === "processing" ? 202 : 200 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}
