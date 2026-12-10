import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Slider from "@/lib/model/slider";

export async function GET() {
    try {
        await dbConnect();

        const sliders = await Slider.find({
            status: "active",
        })
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(
            {
                success: true,
                sliders,
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Fetch Active Sliders Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch active sliders",
            },
            { status: 500 }
        );
    }
}