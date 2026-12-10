
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Category from "@/lib/model/category";
import Product from "@/lib/model/product";

export async function DELETE(request, { params }) {
    try {
        await dbConnect();

        // 1. Verify admin
        const decoded = await verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const role = String(decoded.role || "").toLowerCase();

        if (role !== "admin" && decoded.isAdmin !== true) {
            return NextResponse.json(
                { success: false, message: "Only admin can delete category" },
                { status: 403 }
            );
        }

        // 2. Get category ID
        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid category ID" },
                { status: 400 }
            );
        }

        // 3. Check category exists
        const category = await Category.findById(id);

        if (!category) {
            return NextResponse.json(
                { success: false, message: "Category not found" },
                { status: 404 }
            );
        }

        // 4. Check associated products
        const productExists = await Product.findOne({
            category: id,
        }).select("_id");

        if (productExists) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This category contains products. Please move or remove those products before deleting the category.",
                },
                { status: 409 }
            );
        }

        // 5. Delete category
        await Category.findByIdAndDelete(id);

        return NextResponse.json(
            {
                success: true,
                message: "Category deleted successfully",
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Delete Category Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to delete category",
            },
            { status: 500 }
        );
    }
}
