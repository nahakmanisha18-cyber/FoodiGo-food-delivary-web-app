
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Product from "@/lib/model/product";
import Category from "@/lib/model/category";

export async function GET(request) {
    try {
        await dbConnect();

        // 1. Check Admin Token
        let decoded = null;

        try {
            decoded = await verifyToken(request);
        } catch {
            decoded = null;
        }

        const role = String(decoded?.role || "").toLowerCase();

        const isAdmin =
            role === "admin" || decoded?.isAdmin === true;


        // 2. Product Filter
        const { searchParams } = new URL(request.url);

        const categorySlug = searchParams.get("category");

        let filter = {};

        // Customer can see active and available products
        if (!isAdmin) {
            const activeCategories = await Category.find({
                status: "active",
            }).distinct("_id");

            filter = {
                status: "active",
                isAvailable: true,
                category: { $in: activeCategories },
            };
        }

        // 3. Filter by selected category
        if (categorySlug) {
            const escapedCategory = categorySlug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const categoryQuery = [
                { slug: categorySlug.toLowerCase() },
                { name: { $regex: `^${escapedCategory}$`, $options: "i" } },
            ];

            if (mongoose.isValidObjectId(categorySlug)) {
                categoryQuery.push({ _id: categorySlug });
            }

            const selectedCategory = await Category.findOne({
                status: "active",
                $or: categoryQuery,
            });

            if (!selectedCategory) {
                return NextResponse.json({
                    success: true,
                    message: "Category not found",
                    count: 0,
                    products: [],
                });
            }

            // Customer category filter
            if (!isAdmin) {
                filter.category = selectedCategory._id;
            } else {
                // Admin can see all products of selected category
                filter.category = selectedCategory._id;
            }
        }
            

        // 3. Get Products
        const products = await Product.find(filter)
            .populate("category", "name slug image")
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(
            {
                success: true,
                message: "Products fetched successfully",
                count: products.length,
                products,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Get All Products Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch products",
            },
            { status: 500 }
        );
    }
}
