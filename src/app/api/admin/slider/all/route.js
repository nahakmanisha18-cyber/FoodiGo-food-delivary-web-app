import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Slider from "@/lib/model/slider";
import { verifyToken } from "@/lib/verifyToken";

export async function GET(request) {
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

        await dbConnect();
        const sliders = await Slider.find().sort({ createdAt: -1 }).lean();

        return NextResponse.json({
            success: true,
            sliders: sliders.map((slider) => ({
                ...slider,
                _id: slider._id.toString(),
            })),
        });
    } catch (error) {
        console.error("Fetch Sliders Error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch sliders" },
            { status: 500 }
        );
    }
}