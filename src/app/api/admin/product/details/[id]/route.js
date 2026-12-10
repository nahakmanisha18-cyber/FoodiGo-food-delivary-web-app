
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import Product from "@/lib/model/product";

export async function GET(request, { params }) {
    try {
        await dbConnect();

        const { id } = await params;

        if (typeof id !== "string" || !id.trim()) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Product ID or slug is required.",
                },
                { status: 400 }
            );
        }

        const productFilter = mongoose.Types.ObjectId.isValid(id)
            ? { _id: id }
            : { slug: id };

        const product = await Product.findOne({
            ...productFilter,
            status: "active",
        })
            .populate("category", "name slug image")
            .lean();

        if (!product) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Product not found.",
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Product details fetched successfully.",
                product,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("GET PRODUCT DETAILS ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch product details.",
                error: error.message,
            },
            { status: 500 }
        );
    }
}
