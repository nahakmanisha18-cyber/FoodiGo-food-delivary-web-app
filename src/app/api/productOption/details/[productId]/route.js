
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import Product from "@/lib/model/product";
import ProductOption from "@/lib/model/productOption";

export async function GET(request, { params }) {
    try {
        await dbConnect();

        const { productId } = await params;

        if (typeof productId !== "string" || !productId.trim()) {
            return NextResponse.json(
                { success: false, message: "Product ID or slug is required" },
                { status: 400 }
            );
        }

        const productFilter = mongoose.Types.ObjectId.isValid(productId)
            ? { _id: productId }
            : { slug: productId };
        const product = await Product.findOne({
            ...productFilter,
            status: "active",
        })
            .select("_id")
            .lean();

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product not found" },
                { status: 404 }
            );
        }

        const productOption = await ProductOption.findOne({
            product: product._id,
            status: "active",
        });

        if (!productOption) {
            return NextResponse.json(
                {
                    success: true,
                    message: "No additional options available",
                    productOption: null,
                },
                { status: 200 }
            );
        }

        return NextResponse.json({
            success: true,
            productOption,
        });
    } catch (error) {
        console.error("Product Option Details Error:", error);

        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
