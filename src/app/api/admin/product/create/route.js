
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

export async function POST(request) {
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

        // 2. Get Request Data
        const {
            name,
            description,
            image,
            images = [],
            category,
            price,
            discountPrice,
            stockQuantity = 0,
            foodType,
            preparationTime,
            ingredients,
            isAvailable,
            isFeatured,
            status,
            rating,
            numReviews,
        } = await request.json();

        // 3. Required Fields
        if (
            !name?.trim() ||
            !description?.trim() ||
            !image?.trim() ||
            !category ||
            price === undefined ||
            price === null ||
            price === ""
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide all required product fields",
                },
                { status: 400 }
            );
        }

        // 4. Validate Image
        if (!image.startsWith("https://")) {
            return NextResponse.json(
                { success: false, message: "Invalid product image URL" },
                { status: 400 }
            );
        }

        if (!Array.isArray(images)) {
            return NextResponse.json(
                { success: false, message: "Images must be an array" },
                { status: 400 }
            );
        }

        if (
            images.some(
                (img) => typeof img !== "string" || !img.startsWith("https://")
            )
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid gallery image URL" },
                { status: 400 }
            );
        }

        // 5. Validate Category ID
        if (!mongoose.Types.ObjectId.isValid(category)) {
            return NextResponse.json(
                { success: false, message: "Invalid category ID" },
                { status: 400 }
            );
        }

        const categoryExists = await Category.findById(category);

        if (!categoryExists) {
            return NextResponse.json(
                { success: false, message: "Category not found" },
                { status: 404 }
            );
        }

        // 6. Validate Price
        const productPrice = Number(price);
        const discount = discountPrice === "" ||
            discountPrice === null ||
            discountPrice === undefined
            ? null
            : Number(discountPrice);

        if (!Number.isFinite(productPrice) || productPrice < 0) {
            return NextResponse.json(
                { success: false, message: "Invalid product price" },
                { status: 400 }
            );
        }

        if (
            discount !== null &&
            (!Number.isFinite(discount) ||
                discount < 0 ||
                discount >= productPrice)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Discount price must be less than regular price",
                },
                { status: 400 }
            );
        }

        const productStockQuantity = Number(stockQuantity);
        if (
            !Number.isInteger(productStockQuantity) ||
            productStockQuantity < 0
        ) {
            return NextResponse.json(
                { success: false, message: "Stock quantity must be a whole number of zero or more" },
                { status: 400 }
            );
        }

        const productRating = rating === undefined ? 0 : Number(rating);
        const reviewCount = numReviews === undefined ? 0 : Number(numReviews);

        if (
            !Number.isFinite(productRating) ||
            productRating < 0 ||
            productRating > 5
        ) {
            return NextResponse.json(
                { success: false, message: "Rating must be between 0 and 5" },
                { status: 400 }
            );
        }

        if (!Number.isInteger(reviewCount) || reviewCount < 0) {
            return NextResponse.json(
                { success: false, message: "Review count must be zero or more" },
                { status: 400 }
            );
        }

        // 7. Validate Food Type
        const validFoodTypes = ["veg", "non-veg", "egg"];
        const selectedFoodType = foodType || "veg";

        if (!validFoodTypes.includes(selectedFoodType)) {
            return NextResponse.json(
                { success: false, message: "Invalid food type" },
                { status: 400 }
            );
        }

        // 8. Validate Status
        const selectedStatus = status || "active";

        if (!["active", "inactive"].includes(selectedStatus)) {
            return NextResponse.json(
                { success: false, message: "Invalid product status" },
                { status: 400 }
            );
        }

        // 9. Create Unique Slug
        const slug = createSlug(name);

        const existingProduct = await Product.findOne({ slug });

        if (existingProduct) {
            return NextResponse.json(
                { success: false, message: "Product name already exists" },
                { status: 409 }
            );
        }

        // 10. Create Product
        const product = await Product.create({
            name: name.trim(),
            slug,
            description: description.trim(),

            image,
            images,

            category,
            price: productPrice,
            discountPrice: discount,
            stockQuantity: productStockQuantity,
            foodType: selectedFoodType,
            preparationTime: Number(preparationTime) || 20,
            ingredients: Array.isArray(ingredients) ? ingredients : [],
            isAvailable: isAvailable ?? true,
            isFeatured: isFeatured ?? false,
            status: selectedStatus,
            rating: productRating,
            numReviews: reviewCount,
        });

        return NextResponse.json(
            {
                success: true,
                message: "Product created successfully",
                product,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create Product Error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "Product already exists" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to create product",
            },
            { status: 500 }
        );
    }
}
