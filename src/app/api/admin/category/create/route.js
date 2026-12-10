
import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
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
                { success: false, message: "Only admin can create category" },
                { status: 403 }
            );
        }

        // 2. Get request body
        const body = await request.json();

        const { name, description, image, status, sortOrder } = body;

        // 3. Validation
        if (!name?.trim() || !image?.trim()) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category name and image are required",
                },
                { status: 400 }
            );
        }

        if (!image.startsWith("https://")) {
            return NextResponse.json(
                { success: false, message: "Invalid category image URL" },
                { status: 400 }
            );
        }

        const slug = createSlug(name);

        if (!slug) {
            return NextResponse.json(
                { success: false, message: "Invalid category name" },
                { status: 400 }
            );
        }

        // 4. Check duplicate category
        const existingCategory = await Category.findOne({
            $or: [
                { name: name.trim() },
                { slug },
            ],
        });

        if (existingCategory) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category already exists",
                },
                { status: 409 }
            );
        }

        // 5. Validate status
        const categoryStatus = status || "active";

        if (!["active", "inactive"].includes(categoryStatus)) {
            return NextResponse.json(
                { success: false, message: "Invalid category status" },
                { status: 400 }
            );
        }

        // 6. Create category
        const category = await Category.create({
            name: name.trim(),
            slug,
            description: description?.trim() || "",
            image,
            status: categoryStatus,
            sortOrder: Number.isFinite(Number(sortOrder))
                ? Number(sortOrder)
                : 0,
        });

        return NextResponse.json(
            {
                success: true,
                message: "Category created successfully",
                category,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create Category Error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "Category name or slug already exists" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to create category",
            },
            { status: 500 }
        );
    }
}
