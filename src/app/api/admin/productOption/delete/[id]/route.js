
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import ProductOption from "@/lib/model/productOption";

export async function DELETE(request, { params }) {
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

        const deletedOption = await ProductOption.findByIdAndDelete(id);

        if (!deletedOption) {
            return NextResponse.json(
                { success: false, message: "Product options not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Product options deleted successfully",
        });
    } catch (error) {
        console.error("Delete Product Option Error:", error);

        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
