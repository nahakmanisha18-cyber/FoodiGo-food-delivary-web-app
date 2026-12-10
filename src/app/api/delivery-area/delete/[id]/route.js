import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import DeliveryArea from "@/lib/model/deliveryArea";
import { requireAdmin } from "@/lib/requireAdmin";

export async function DELETE(request, { params }) {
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

        await dbConnect();
        const deliveryArea = await DeliveryArea.findByIdAndDelete(id).select("_id");
        if (!deliveryArea) {
            return NextResponse.json(
                { success: false, message: "Delivery area not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Delivery area deleted successfully.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Delete Delivery Area Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to delete delivery area.",
            },
            { status: 500 }
        );
    }
}
