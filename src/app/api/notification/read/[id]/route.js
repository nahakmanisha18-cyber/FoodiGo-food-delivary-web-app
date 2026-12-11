import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Notification from "@/lib/model/notification";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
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

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid notification." },
                { status: 400 }
            );
        }

        const notification = await Notification.findOneAndUpdate(
            { _id: id, user: userId },
            { $set: { isRead: true, readAt: new Date() } },
            { new: true }
        );
        if (!notification) {
            return NextResponse.json(
                { success: false, message: "Notification not found." },
                { status: 404 }
            );
        }

        const unreadCount = await Notification.countDocuments({
            user: userId,
            isRead: false,
        });
        return NextResponse.json({
            success: true,
            notification,
            unreadCount,
        });
    } catch (error) {
        console.error("Mark Notification Read Error:", error);
        return NextResponse.json(
            { success: false, message: "Could not update notification." },
            { status: 500 }
        );
    }
}
