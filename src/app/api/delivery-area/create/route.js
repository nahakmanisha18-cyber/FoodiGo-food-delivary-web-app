import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import DeliveryArea from "@/lib/model/deliveryArea";
import { requireAdmin } from "@/lib/requireAdmin";
import { validateDeliveryArea } from "@/lib/deliveryAreaValidation";

export async function POST(request) {
    try {
        const auth = await requireAdmin(request);
        if (auth.error) {
            return NextResponse.json(
                { success: false, message: auth.error },
                { status: auth.status }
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

        const validation = validateDeliveryArea(body);
        if (validation.error) {
            return NextResponse.json(
                { success: false, message: validation.error },
                { status: 400 }
            );
        }

        await dbConnect();
        const existingArea = await DeliveryArea.findOne({
            pincode: validation.data.pincode,
        }).select("_id");

        if (existingArea) {
            return NextResponse.json(
                { success: false, message: "A delivery area already exists for this PIN code." },
                { status: 409 }
            );
        }

        const deliveryArea = await DeliveryArea.create(validation.data);
        return NextResponse.json(
            {
                success: true,
                message: "Delivery area created successfully.",
                deliveryArea,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create Delivery Area Error:", error);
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
                message: error.message || "Failed to create delivery area.",
            },
            { status: 500 }
        );
    }
}
