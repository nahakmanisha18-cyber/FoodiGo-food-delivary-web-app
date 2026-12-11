import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Notification from "@/lib/model/notification";

export const runtime = "nodejs";

export async function PATCH(request) {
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

        const now = new Date();
        const result = await Notification.updateMany(
            { user: userId, isRead: false },
            { $set: { isRead: true, readAt: now } }
        );

        return NextResponse.json({
            success: true,
            updatedCount: result.modifiedCount || 0,
            unreadCount: 0,
        });
    } catch (error) {
        console.error("Mark All Notifications Read Error:", error);
        return NextResponse.json(
            { success: false, message: "Could not update notifications." },
            { status: 500 }
        );
    }
}
