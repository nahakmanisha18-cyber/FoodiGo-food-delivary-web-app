import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Order from "@/lib/model/order";
import {
    CheckoutError,
    confirmRazorpayOrder,
    getAuthenticatedCheckoutUser,
    serializeOrder,
} from "@/lib/orderCheckout";
import {
    fetchAndVerifyRazorpayPayment,
    isValidRazorpaySignature,
} from "@/lib/razorpayServer";

export const runtime = "nodejs";

const errorResponse = (error) => {
    if (error instanceof CheckoutError) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: error.status }
        );
    }

    console.error("Verify Razorpay Payment Error:", error?.message || error);
    return NextResponse.json(
        { success: false, message: "Could not verify the payment." },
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

        const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
            body || {};
        if (
            !mongoose.Types.ObjectId.isValid(orderId) ||
            typeof razorpay_order_id !== "string" ||
            !/^order_[A-Za-z0-9]+$/.test(razorpay_order_id) ||
            typeof razorpay_payment_id !== "string" ||
            !/^pay_[A-Za-z0-9]+$/.test(razorpay_payment_id)
        ) {
            throw new CheckoutError("Required payment details are invalid.");
        }

        await dbConnect();
        const user = await getAuthenticatedCheckoutUser(request);
        const order = await Order.findOne({
            _id: orderId,
            user: user._id,
            paymentMethod: "razorpay",
        });
        if (!order) {
            throw new CheckoutError("Order not found.", 404);
        }
        if (order.razorpayOrderId !== razorpay_order_id) {
            throw new CheckoutError(
                "Razorpay order does not match this checkout.",
                409
            );
        }
        if (
            !isValidRazorpaySignature(
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            )
        ) {
            throw new CheckoutError("Razorpay signature verification failed.", 400);
        }

        const payment = await fetchAndVerifyRazorpayPayment(
            order,
            razorpay_payment_id
        );
        const confirmedOrder = await confirmRazorpayOrder(
            order,
            payment,
            "signature"
        );

        return NextResponse.json({
            success: true,
            message: "Payment verified and order confirmed.",
            order: serializeOrder(confirmedOrder),
        });
    } catch (error) {
        return errorResponse(error);
    }
}
