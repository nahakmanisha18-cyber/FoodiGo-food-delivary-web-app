
import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Slider from "@/lib/model/slider";

export async function POST(request) {
    try {
        await dbConnect();

        // 1. Verify logged-in user
        const decoded = await verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized access",
                },
                { status: 401 }
            );
        }

        // 2. Admin access check
        const role = String(decoded.role || "").toLowerCase();

        if (role !== "admin" && decoded.isAdmin !== true) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only admin can create sliders",
                },
                { status: 403 }
            );
        }

        // 3. Get form data
        const body = await request.json();

        const {
            title,
            description,
            image,
            buttonText,
            buttonLink,
            status,
        } = body;

        // 4. Validate required fields
        if (
            !title?.trim() ||
            !description?.trim() ||
            !image?.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Title, description and image are required",
                },
                { status: 400 }
            );
        }

        // 5. Validate image URL
        if (!image.startsWith("https://")) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide a valid image URL",
                },
                { status: 400 }
            );
        }

        // 6. Validate status
        const sliderStatus = status || "active";

        if (!["active", "inactive"].includes(sliderStatus)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid slider status",
                },
                { status: 400 }
            );
        }

        // 7. Create slider
        const slider = await Slider.create({
            title: title.trim(),
            description: description.trim(),
            image,
            buttonText: buttonText?.trim() || "Order Now",
            buttonLink: buttonLink?.trim() || "/menu",
            status: sliderStatus,
        });

        // 8. Success response
        return NextResponse.json(
            {
                success: true,
                message: "Slider created successfully",
                slider,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create Slider Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to create slider",
            },
            { status: 500 }
        );
    }
}
