import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";

export async function PATCH(request) {
    try {
        const decoded = await verifyToken(request);
        const role = String(decoded?.role || "").toLowerCase();

        if (!decoded || (role !== "admin" && decoded.isAdmin !== true)) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        const { currentPassword, newPassword } = await request.json();

        if (typeof currentPassword !== "string" || !currentPassword) {
            return NextResponse.json(
                { success: false, message: "Current password is required" },
                { status: 400 }
            );
        }

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 8 ||
            newPassword.length > 72
        ) {
            return NextResponse.json(
                { success: false, message: "New password must be 8–72 characters long" },
                { status: 400 }
            );
        }

        await dbConnect();
        const user = await User.findById(decoded.id).select("+password role isActive isBlocked");

        if (!user || user.role !== "admin" || user.isBlocked || user.isActive === false) {
            return NextResponse.json(
                { success: false, message: "Admin account not found or inactive" },
                { status: 404 }
            );
        }

        if (!user.password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This account does not have a password. Use your Google account to sign in.",
                },
                { status: 409 }
            );
        }

        const matches = await bcrypt.compare(currentPassword, user.password);
        if (!matches) {
            return NextResponse.json(
                { success: false, message: "Current password is incorrect" },
                { status: 400 }
            );
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        return NextResponse.json({
            success: true,
            message: "Password changed successfully",
        });
    } catch (error) {
        console.error("Change Admin Password Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Failed to change password" },
            { status: 500 }
        );
    }
}
