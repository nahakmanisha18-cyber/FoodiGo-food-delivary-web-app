import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
    dbConnect,
    isDatabaseConnectionError,
} from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";

export async function PATCH(request) {
    try {
        const decoded = await verifyToken(request);

        if (!decoded?.id) {
            return NextResponse.json(
                { success: false, message: "Authentication required." },
                { status: 401 }
            );
        }

        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid request body." },
                { status: 400 }
            );
        }

        const { currentPassword, newPassword, confirmPassword } = body || {};

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 8 ||
            newPassword.length > 72
        ) {
            return NextResponse.json(
                { success: false, message: "New password must be 8–72 characters long." },
                { status: 400 }
            );
        }

        if (newPassword !== confirmPassword) {
            return NextResponse.json(
                { success: false, message: "New password and confirmation do not match." },
                { status: 400 }
            );
        }

        await dbConnect();
        const user = await User.findById(decoded.id).select(
            "+password role isActive isBlocked"
        );

        if (
            !user ||
            user.role !== "user" ||
            user.isBlocked ||
            user.isActive === false
        ) {
            return NextResponse.json(
                { success: false, message: "User account not found or inactive." },
                { status: 403 }
            );
        }

        if (!user.password) {
            user.password = await bcrypt.hash(newPassword, 12);
            await user.save();

            return NextResponse.json({
                success: true,
                message: "Password created successfully.",
            });
        }

        if (typeof currentPassword !== "string" || !currentPassword) {
            return NextResponse.json(
                { success: false, message: "Current password is required." },
                { status: 400 }
            );
        }

        const matches = await bcrypt.compare(currentPassword, user.password);
        if (!matches) {
            return NextResponse.json(
                { success: false, message: "Current password is incorrect." },
                { status: 400 }
            );
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        return NextResponse.json({
            success: true,
            message: "Password changed successfully.",
        });
    } catch (error) {
        console.error("Change User Password Error:", error);

        if (isDatabaseConnectionError(error)) {
            return NextResponse.json(
                { success: false, message: "Database is unavailable. Please try again later." },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { success: false, message: "Failed to change password." },
            { status: 500 }
        );
    }
}