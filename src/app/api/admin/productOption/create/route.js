
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Product from "@/lib/model/product";
import ProductOption from "@/lib/model/productOption";

export async function POST(request) {
    try {
        await dbConnect();

        // 1. Admin authentication
        const user = await verifyToken(request);

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const isAdmin =
            String(user.role || "").toLowerCase() === "admin" ||
            user.isAdmin === true;

        if (!isAdmin) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        // 2. Get request data
        const body = await request.json();

        const { product, variants, addOns, status } = body;

        // 3. Validate product ID
        if (!mongoose.Types.ObjectId.isValid(product)) {
            return NextResponse.json(
                { success: false, message: "Invalid product ID" },
                { status: 400 }
            );
        }

        // 4. Check product exists
        const existingProduct = await Product.findById(product);

        if (!existingProduct) {
            return NextResponse.json(
                { success: false, message: "Product not found" },
                { status: 404 }
            );
        }

        // 5. Validate variants and add-ons
        if (!Array.isArray(variants) || !Array.isArray(addOns)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Variants and add-ons must be arrays",
                },
                { status: 400 }
            );
        }

        const validOption = (item) =>
            item &&
            typeof item.name === "string" &&
            item.name.trim() &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) >= 0;

        if (!variants.every(validOption) || !addOns.every(validOption)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Every option needs a valid name and price",
                },
                { status: 400 }
            );
        }

        if (variants.length === 0 && addOns.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Add at least one variant or add-on",
                },
                { status: 400 }
            );
        }

        // 6. Prevent duplicate option document
        const alreadyExists = await ProductOption.findOne({ product });

        if (alreadyExists) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Options already exist for this product",
                },
                { status: 409 }
            );
        }

        // 7. Save product options
        const productOption = await ProductOption.create({
            product,
            variants,
            addOns,
            status: status || "active",
        });

        return NextResponse.json(
            {
                success: true,
                message: "Product options created successfully",
                productOption,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create Product Option Error:", error);

        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
