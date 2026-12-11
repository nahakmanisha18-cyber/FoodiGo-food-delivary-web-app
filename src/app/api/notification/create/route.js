import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import { createNotification } from "@/lib/createNotification";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        await dbConnect();
        const decoded = verifyToken(request);
        const userId = decoded?.id || decoded?._id || decoded?.userId;
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return NextResponse.json(
                { success: false, message: "Authentication required." },
                { status: 401 }
            );
        }

        const body = await request.json();
        if (body?.orderId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only authorized order and payment operations can create order notifications.",
                },
                { status: 403 }
            );
        }

        const notification = await createNotification({
            userId,
            title: body?.title,
            message: body?.message,
            type: "general",
        });

        return NextResponse.json(
            { success: true, notification },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            { success: false, message: error.message || "Could not create notification." },
            { status: 400 }
        );
    }
}
