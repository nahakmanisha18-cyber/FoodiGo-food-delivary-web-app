import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Order from "@/lib/model/order";
import {
    getAuthenticatedCheckoutUser,
    serializeOrder,
} from "@/lib/orderCheckout";

export const runtime = "nodejs";

export async function GET(request) {
    try {
        await dbConnect();
        const user = await getAuthenticatedCheckoutUser(request);
        const orders = await Order.find({ user: user._id })
            .sort({ createdAt: -1 })
            .limit(25)
            .lean();

        return NextResponse.json({
            success: true,
            orders: orders.map(serializeOrder),
        });
    } catch (error) {
        const status = Number(error.status) || 500;
        if (status === 500) {
            console.error("Get User Orders Error:", error?.message || error);
        }
        return NextResponse.json(
            {
                success: false,
                message:
                    status === 500
                        ? "Could not load your orders."
                        : error.message,
            },
            { status }
        );
    }
}
