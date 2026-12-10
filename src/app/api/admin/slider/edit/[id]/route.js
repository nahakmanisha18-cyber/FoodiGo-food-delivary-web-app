import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import Slider from "@/lib/model/slider";
import { verifyToken } from "@/lib/verifyToken";

export async function GET(request, { params }) {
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
                { success: false, message: "Only admin can view sliders" },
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
        const slider = await Slider.findById(id).lean();

        if (!slider) {
            return NextResponse.json(
                { success: false, message: "Slider not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            slider: { ...slider, _id: slider._id.toString() },
        });
    } catch (error) {
        console.error("Fetch Slider Error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch slider" },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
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
                { success: false, message: "Only admin can update sliders" },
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

        const body = await request.json();
        const { title, description, image, buttonText, buttonLink, status } = body;

        if (!title?.trim() || !description?.trim()) {
            return NextResponse.json(
                { success: false, message: "Title and description are required" },
                { status: 400 }
            );
        }

        if (image !== undefined && !image.startsWith("https://")) {
            return NextResponse.json(
                { success: false, message: "Please provide a valid image URL" },
                { status: 400 }
            );
        }

        if (status !== undefined && !["active", "inactive"].includes(status)) {
            return NextResponse.json(
                { success: false, message: "Invalid slider status" },
                { status: 400 }
            );
        }

        await dbConnect();
        const slider = await Slider.findByIdAndUpdate(
            id,
            {
                title: title.trim(),
                description: description.trim(),
                ...(image ? { image } : {}),
                buttonText: buttonText?.trim() || "Order Now",
                buttonLink: buttonLink?.trim() || "/menu",
                status: status || "active",
            },
            { new: true, runValidators: true }
        ).lean();

        if (!slider) {
            return NextResponse.json(
                { success: false, message: "Slider not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Slider updated successfully",
            slider: { ...slider, _id: slider._id.toString() },
        });
    } catch (error) {
        console.error("Update Slider Error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update slider" },
            { status: 500 }
        );
    }
}