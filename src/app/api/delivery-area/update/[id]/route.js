import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import DeliveryArea from "@/lib/model/deliveryArea";
import { requireAdmin } from "@/lib/requireAdmin";
import { validateDeliveryArea } from "@/lib/deliveryAreaValidation";

export async function PUT(request, { params }) {
    try {
        const auth = await requireAdmin(request);
        if (auth.error) {
            return NextResponse.json(
                { success: false, message: auth.error },
                { status: auth.status }
            );
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid delivery area ID." },
                { status: 400 }
            );
        }

        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid request body." },
                { status: 400 }
            );
        }

        const validation = validateDeliveryArea(body, { partial: true });
        if (validation.error) {
            return NextResponse.json(
                { success: false, message: validation.error },
                { status: 400 }
            );
        }

        await dbConnect();
        if (validation.data.pincode) {
            const duplicate = await DeliveryArea.findOne({
                _id: { $ne: id },
                pincode: validation.data.pincode,
            }).select("_id");
            if (duplicate) {
                return NextResponse.json(
                    { success: false, message: "A delivery area already exists for this PIN code." },
                    { status: 409 }
                );
            }
        }

        const deliveryArea = await DeliveryArea.findByIdAndUpdate(
            id,
            { $set: validation.data },
            { new: true, runValidators: true }
        );

        if (!deliveryArea) {
            return NextResponse.json(
                { success: false, message: "Delivery area not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Delivery area updated successfully.",
                deliveryArea,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update Delivery Area Error:", error);
        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "A delivery area already exists for this PIN code." },
                { status: 409 }
            );
        }
        if (error.name === "ValidationError") {
            return NextResponse.json(
                { success: false, message: error.message },
                { status: 400 }
            );
        }
        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to update delivery area.",
            },
            { status: 500 }
        );
    }
}
