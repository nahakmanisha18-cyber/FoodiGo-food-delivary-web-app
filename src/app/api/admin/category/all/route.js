
import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Category from "@/lib/model/category";

export async function GET(request) {
    try {
        await dbConnect();

        // Check admin login
        const decoded = await verifyToken(request);

        const role = String(decoded?.role || "").toLowerCase();
        const isAdmin = role === "admin" || decoded?.isAdmin === true;

        // Admin gets all categories
        // Public/customer gets active categories only
        const filter = isAdmin ? {} : { status: "active" };

        const categories = await Category.find(filter)
            .sort({ sortOrder: 1, createdAt: -1 })
            .lean();

        return NextResponse.json(
            {
                success: true,
                message: "Categories fetched successfully",
                count: categories.length,
                categories,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Get All Categories Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch categories",
            },
            { status: 500 }
        );
    }
}
