
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import ProductOption from "@/lib/model/productOption";

export async function PUT(request, { params }) {
    try {
        await dbConnect();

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

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid option ID" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { variants, addOns, status } = body;

        if (
            !Array.isArray(variants) ||
            !Array.isArray(addOns)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid options data" },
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
                { success: false, message: "Invalid variant or add-on" },
                { status: 400 }
            );
        }

        const productOption = await ProductOption.findByIdAndUpdate(
            id,
            {
                $set: {
                    variants,
                    addOns,
                    ...(status ? { status } : {}),
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!productOption) {
            return NextResponse.json(
                { success: false, message: "Product options not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Product options updated successfully",
            productOption,
        });
    } catch (error) {
        console.error("Edit Product Option Error:", error);

        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
