
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Product from "@/lib/model/product";
import Category from "@/lib/model/category";

const createSlug = (value) => {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

export async function GET(request, { params }) {
    try {
        const decoded = await verifyToken(request);
        const role = String(decoded?.role || "").toLowerCase();

        if (!decoded || (role !== "admin" && decoded.isAdmin !== true)) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid product ID" },
                { status: 400 }
            );
        }

        await dbConnect();
        const product = await Product.findById(id)
            .populate("category", "name slug image")
            .lean();

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, product });
    } catch (error) {
        console.error("Get Product Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch product" },
            { status: 500 }
        );
    }
}

export async function PUT(request, { params }) {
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

        // 3. Find Product
        const product = await Product.findById(id);

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product not found" },
                { status: 404 }
            );
        }

        // 4. Request Data
        const data = await request.json();

        const allowedFields = [
            "name",
            "description",
            "image",
            "category",
            "price",
            "discountPrice",
            "stockQuantity",
            "foodType",
            "preparationTime",
            "ingredients",
            "isAvailable",
            "isFeatured",
            "status",
            "rating",
            "numReviews",
        ];

        // 5. Update Only Allowed Fields
        for (const key of allowedFields) {
            if (!Object.prototype.hasOwnProperty.call(data, key)) {
                continue;
            }

            const value = data[key];

            if (key === "name") {
                if (typeof value !== "string" || !value.trim()) {
                    return NextResponse.json(
                        { success: false, message: "Invalid product name" },
                        { status: 400 }
                    );
                }

                const slug = createSlug(value);

                const duplicate = await Product.findOne({
                    slug,
                    _id: { $ne: id },
                });

                if (duplicate) {
                    return NextResponse.json(
                        { success: false, message: "Product name already exists" },
                        { status: 409 }
                    );
                }

                product.name = value.trim();
                product.slug = slug;
            }

            else if (key === "description") {
                if (typeof value !== "string" || !value.trim()) {
                    return NextResponse.json(
                        { success: false, message: "Invalid description" },
                        { status: 400 }
                    );
                }

                product.description = value.trim();
            }

            else if (key === "image") {
                if (
                    typeof value !== "string" ||
                    !value.startsWith("https://")
                ) {
                    return NextResponse.json(
                        { success: false, message: "Invalid image URL" },
                        { status: 400 }
                    );
                }

                product.image = value;
            }

            else if (key === "category") {
                if (!mongoose.Types.ObjectId.isValid(value)) {
                    return NextResponse.json(
                        { success: false, message: "Invalid category ID" },
                        { status: 400 }
                    );
                }

                const categoryExists = await Category.findById(value);

                if (!categoryExists) {
                    return NextResponse.json(
                        { success: false, message: "Category not found" },
                        { status: 404 }
                    );
                }

                product.category = value;
            }

            else if (key === "price") {
                const price = Number(value);

                if (!Number.isFinite(price) || price < 0) {
                    return NextResponse.json(
                        { success: false, message: "Invalid product price" },
                        { status: 400 }
                    );
                }

                product.price = price;
            }

            else if (key === "discountPrice") {
                if (value === null || value === "") {
                    product.discountPrice = null;
                } else {
                    const discount = Number(value);

                    if (
                        !Number.isFinite(discount) ||
                        discount < 0
                    ) {
                        return NextResponse.json(
                            { success: false, message: "Invalid discount price" },
                            { status: 400 }
                        );
                    }

                    product.discountPrice = discount;
                }
            }

            else if (key === "stockQuantity") {
                const stockQuantity = Number(value);
                if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
                    return NextResponse.json(
                        { success: false, message: "Stock quantity must be a whole number of zero or more" },
                        { status: 400 }
                    );
                }

                product.stockQuantity = stockQuantity;
            }

            else if (key === "foodType") {
                if (!["veg", "non-veg", "egg"].includes(value)) {
                    return NextResponse.json(
                        { success: false, message: "Invalid food type" },
                        { status: 400 }
                    );
                }

                product.foodType = value;
            }

            else if (key === "preparationTime") {
                const time = Number(value);

                if (!Number.isInteger(time) || time < 1) {
                    return NextResponse.json(
                        { success: false, message: "Invalid preparation time" },
                        { status: 400 }
                    );
                }

                product.preparationTime = time;
            }

            else if (key === "ingredients") {
                if (
                    !Array.isArray(value) ||
                    !value.every((item) => typeof item === "string")
                ) {
                    return NextResponse.json(
                        { success: false, message: "Invalid ingredients" },
                        { status: 400 }
                    );
                }

                product.ingredients = value;
            }

            else if (key === "isAvailable" || key === "isFeatured") {
                if (typeof value !== "boolean") {
                    return NextResponse.json(
                        { success: false, message: `Invalid ${key} value` },
                        { status: 400 }
                    );
                }

                product[key] = value;
            }

            else if (key === "status") {
                if (!["active", "inactive"].includes(value)) {
                    return NextResponse.json(
                        { success: false, message: "Invalid product status" },
                        { status: 400 }
                    );
                }

                product.status = value;
            }

            else if (key === "rating") {
                const rating = Number(value);

                if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
                    return NextResponse.json(
                        { success: false, message: "Rating must be between 0 and 5" },
                        { status: 400 }
                    );
                }

                product.rating = rating;
            }

            else if (key === "numReviews") {
                const numReviews = Number(value);

                if (!Number.isInteger(numReviews) || numReviews < 0) {
                    return NextResponse.json(
                        { success: false, message: "Review count must be zero or more" },
                        { status: 400 }
                    );
                }

                product.numReviews = numReviews;
            }
        }

        // 6. Validate Final Discount
        if (
            product.discountPrice !== null &&
            product.discountPrice !== undefined &&
            product.discountPrice >= product.price
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Discount price must be less than regular price",
                },
                { status: 400 }
            );
        }

        // 7. Save Updated Product
        await product.save();

        const updatedProduct = await Product.findById(id)
            .populate("category", "name slug image");

        return NextResponse.json(
            {
                success: true,
                message: "Product updated successfully",
                product: updatedProduct,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Edit Product Error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "Product already exists" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to update product",
            },
            { status: 500 }
        );
    }
}
