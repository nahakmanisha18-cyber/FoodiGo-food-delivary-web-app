import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import DeliveryArea from "@/lib/model/deliveryArea";

export async function GET(request) {
    try {
        const pincode = request.nextUrl.searchParams.get("pincode")?.trim() || "";
        if (!/^\d{6}$/.test(pincode)) {
            return NextResponse.json(
                { success: false, message: "PIN code must contain exactly 6 digits." },
                { status: 400 }
            );
        }

        await dbConnect();
        const area = await DeliveryArea.findOne({
            pincode,
            isActive: true,
        })
            .select(
                "areaName pincode city state deliveryCharge estimatedDeliveryTime minimumOrderAmount freeDeliveryAbove"
            )
            .lean();

        if (!area) {
            return NextResponse.json(
                {
                    success: true,
                    message: "Delivery is not available in this area yet.",
                    isAvailable: false,
                    pincode,
                    deliveryArea: null,
                },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Delivery is available in this area.",
                isAvailable: true,
                pincode,
                deliveryArea: area,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Check Delivery Area Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to check delivery availability.",
            },
            { status: 500 }
        );
    }
}
