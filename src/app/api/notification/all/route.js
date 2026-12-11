import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Notification from "@/lib/model/notification";

export const runtime = "nodejs";

export async function GET(request) {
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

        const url = new URL(request.url);
        const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10));
        const limit = Math.min(
            50,
            Math.max(1, Number.parseInt(url.searchParams.get("limit") || "25", 10))
        );

        const filter = { user: userId };
        const [notifications, unreadCount, total] = await Promise.all([
            Notification.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Notification.countDocuments({ user: userId, isRead: false }),
            Notification.countDocuments(filter),
        ]);

        return NextResponse.json({
            success: true,
            notifications,
            unreadCount,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Get Notifications Error:", error);
        return NextResponse.json(
            { success: false, message: "Could not load notifications." },
            { status: 500 }
        );
    }
}
