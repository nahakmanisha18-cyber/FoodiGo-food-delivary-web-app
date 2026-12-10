
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Product from "@/lib/model/product";

export async function DELETE(request, { params }) {
    try {
        await dbConnect();

        // 1. Verify Admin
        const decoded = await verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        const role = String(decoded.role || "").toLowerCase();

        if (role !== "admin" && decoded.isAdmin !== true) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        // 2. Get Product ID
        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid product ID" },
                { status: 400 }
            );
        }

        // 3. Check Product
        const product = await Product.findById(id);

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product not found" },
                { status: 404 }
            );
        }

        // Check order references when an Order model is registered by the app.
        const Order = mongoose.models.Order;
        const orderExists = Order
            ? await Order.findOne({ "items.product": id }).select("_id")
            : null;

        if (orderExists) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This product is already used in an order. Mark it inactive instead of deleting it.",
                },
                { status: 409 }
            );
        }

        // 5. Delete Product
        await Product.findByIdAndDelete(id);

        return NextResponse.json(
            {
                success: true,
                message: "Product deleted successfully",
                productId: id,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Delete Product Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to delete product",
            },
            { status: 500 }
        );
    }
}
