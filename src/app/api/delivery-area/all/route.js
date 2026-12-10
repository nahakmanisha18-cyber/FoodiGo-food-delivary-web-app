import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import DeliveryArea from "@/lib/model/deliveryArea";
import { requireAdmin } from "@/lib/requireAdmin";

export async function GET(request) {
    try {
        const auth = await requireAdmin(request);
        if (auth.error) {
            return NextResponse.json(
                { success: false, message: auth.error },
                { status: auth.status }
            );
        }

        await dbConnect();
        const deliveryAreas = await DeliveryArea.find({})
            .sort({ updatedAt: -1 })
            .lean();

        return NextResponse.json(
            {
                success: true,
                message: "Delivery areas fetched successfully.",
                count: deliveryAreas.length,
                deliveryAreas,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get Delivery Areas Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch delivery areas.",
            },
            { status: 500 }
        );
    }
}
