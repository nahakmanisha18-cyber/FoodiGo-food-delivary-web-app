
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Cart from "@/lib/model/cart";

const getUserId = (decoded) =>
    decoded?.id || decoded?._id || decoded?.userId;

export async function DELETE(request, { params }) {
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

        const { itemId } = await params;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return NextResponse.json(
                { success: false, message: "Invalid cart item ID" },
                { status: 400 }
            );
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return NextResponse.json(
                { success: false, message: "Cart not found" },
                { status: 404 }
            );
        }

        const cartItem = cart.items.id(itemId);

        if (!cartItem) {
            return NextResponse.json(
                { success: false, message: "Cart item not found" },
                { status: 404 }
            );
        }

        cart.items.pull({ _id: itemId });

        cart.subtotal = cart.items.reduce(
            (sum, item) => sum + item.totalPrice,
            0
        );

        cart.totalItems = cart.items.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        await cart.save();

        return NextResponse.json(
            {
                success: true,
                message: "Cart item removed successfully",
                cart,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Delete Cart Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to remove cart item",
            },
            { status: 500 }
        );
    }
}
