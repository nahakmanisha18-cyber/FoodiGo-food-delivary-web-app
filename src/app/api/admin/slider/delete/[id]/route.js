import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Slider from "@/lib/model/slider";
import { verifyToken } from "@/lib/verifyToken";

export async function DELETE(request, { params }) {
    try {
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
                { success: false, message: "Only admin can delete sliders" },
                { status: 403 }
            );
        }

        const { id } = await params;
        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid slider ID" },
                { status: 400 }
            );
        }

        await dbConnect();
        const slider = await Slider.findByIdAndDelete(id);

        if (!slider) {
            return NextResponse.json(
                { success: false, message: "Slider not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Slider deleted successfully",
            id,
        });
    } catch (error) {
        console.error("Delete Slider Error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete slider" },
            { status: 500 }
        );
    }
}