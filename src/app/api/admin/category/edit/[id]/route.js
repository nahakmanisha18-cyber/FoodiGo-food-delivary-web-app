
import { NextResponse } from "next/server";
import mongoose from "mongoose";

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

export async function PUT(request, { params }) {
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
                { success: false, message: "Only admin can edit category" },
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

        const category = await Category.findById(id);

        if (!category) {
            return NextResponse.json(
                { success: false, message: "Category not found" },
                { status: 404 }
            );
        }

        // 3. Get update data
        const body = await request.json();

        const {
            name,
            description,
            image,
            status,
            sortOrder,
        } = body;

        // 4. Validate name
        if (name !== undefined) {
            if (!name.trim()) {
                return NextResponse.json(
                    { success: false, message: "Category name cannot be empty" },
                    { status: 400 }
                );
            }

            const newSlug = createSlug(name);

            if (!newSlug) {
                return NextResponse.json(
                    { success: false, message: "Invalid category name" },
                    { status: 400 }
                );
            }

            const duplicate = await Category.findOne({
                _id: { $ne: id },
                $or: [
                    { name: name.trim() },
                    { slug: newSlug },
                ],
            });

            if (duplicate) {
                return NextResponse.json(
                    { success: false, message: "Category already exists" },
                    { status: 409 }
                );
            }

            category.name = name.trim();
            category.slug = newSlug;
        }

        // 5. Update other fields
        if (description !== undefined) {
            category.description = description.trim();
        }

        if (image !== undefined) {
            if (
                typeof image !== "string" ||
                !image.startsWith("https://")
            ) {
                return NextResponse.json(
                    { success: false, message: "Invalid category image URL" },
                    { status: 400 }
                );
            }

            category.image = image;
        }

        if (status !== undefined) {
            if (!["active", "inactive"].includes(status)) {
                return NextResponse.json(
                    { success: false, message: "Invalid category status" },
                    { status: 400 }
                );
            }

            category.status = status;
        }

        if (sortOrder !== undefined) {
            const order = Number(sortOrder);

            if (!Number.isFinite(order) || order < 0) {
                return NextResponse.json(
                    { success: false, message: "Invalid sort order" },
                    { status: 400 }
                );
            }

            category.sortOrder = order;
        }

        // 6. Save updated category
        await category.save();

        return NextResponse.json(
            {
                success: true,
                message: "Category updated successfully",
                category,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Edit Category Error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "Category name or slug already exists" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to update category",
            },
            { status: 500 }
        );
    }
}
