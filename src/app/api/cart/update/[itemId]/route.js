
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Cart from "@/lib/model/cart";
import Product from "@/lib/model/product";

const getUserId = (decoded) =>
    decoded?.id || decoded?._id || decoded?.userId;

export async function PUT(request, { params }) {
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
        const { quantity } = await request.json();

        if (
            !mongoose.Types.ObjectId.isValid(itemId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid item ID or quantity" },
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

        if (quantity > cartItem.quantity) {
            const product = await Product.findById(cartItem.product)
                .select("stockQuantity isAvailable status")
                .lean();
            const stockQuantity = Number(product?.stockQuantity) || 0;
            const quantityInOtherCartItems = cart.items.reduce(
                (sum, item) =>
                    item._id.toString() !== itemId &&
                    item.product.toString() === cartItem.product.toString()
                        ? sum + item.quantity
                        : sum,
                0
            );
            const maxQuantity = stockQuantity - quantityInOtherCartItems;

            if (
                !product ||
                !product.isAvailable ||
                product.status !== "active" ||
                quantity > maxQuantity
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: maxQuantity > 0
                            ? `Only ${maxQuantity} item${maxQuantity === 1 ? "" : "s"} can be in your cart.`
                            : "Product Not Available",
                    },
                    { status: 409 }
                );
            }

            cartItem.stockQuantity = stockQuantity;
        }

        const toPaise = (amount) => Math.round(Number(amount) * 100);
        const unitPricePaise =
            toPaise(
                cartItem.selectedVariant?.name
                    ? cartItem.selectedVariant.price
                    : cartItem.basePrice
            ) +
            cartItem.selectedAddOns.reduce(
                (sum, addon) => sum + toPaise(addon.price),
                0
            );

        cartItem.quantity = quantity;
        cartItem.totalPrice = (unitPricePaise * quantity) / 100;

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
                message: "Cart quantity updated successfully",
                cart,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update Cart Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to update cart",
            },
            { status: 500 }
        );
    }
}
