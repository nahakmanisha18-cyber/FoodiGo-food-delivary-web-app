
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Cart from "@/lib/model/cart";

const getUserId = (decoded) =>
    decoded?.id || decoded?._id || decoded?.userId;

export async function GET(request) {
    try {
        await dbConnect();

        const decoded = verifyToken(request);
        const userId = getUserId(decoded);

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const cart = await Cart.findOne({ user: userId })
            .populate("items.product", "name slug image price discountPrice isAvailable status stockQuantity")
            .lean();

        if (!cart) {
            return NextResponse.json(
                {
                    success: true,
                    message: "Your cart is empty",
                    cart: null,
                    totalItems: 0,
                    subtotal: 0,
                },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Cart fetched successfully",
                cart,
                totalItems: cart.totalItems,
                subtotal: cart.subtotal,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get Cart Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch cart",
            },
            { status: 500 }
        );
    }
}
