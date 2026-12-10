import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";
import { getProfileImageSource } from "@/lib/profileImage";

export async function GET(request) {
    try {
        const decoded = await verifyToken(request);
        const role = String(decoded?.role || "").toLowerCase();

        if (!decoded || (role !== "admin" && decoded.isAdmin !== true)) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        await dbConnect();
        const user = await User.findById(decoded.id)
            .select(
                "fullName email role profileImage profileImageSource googleId isEmailVerified phoneNumber gender dateOfBirth authProvider lastLogin isActive isBlocked createdAt +password"
            )
            .lean();

        if (!user || user.role !== "admin" || user.isBlocked || user.isActive === false) {
            return NextResponse.json(
                { success: false, message: "Admin account not found or inactive" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            user: {
                id: user._id.toString(),
                name: user.fullName,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                profileImageSource: getProfileImageSource(user),
                isEmailVerified: user.isEmailVerified,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth?.toISOString() || null,
                authProvider: user.authProvider,
                lastLogin: user.lastLogin?.toISOString() || null,
                createdAt: user.createdAt?.toISOString() || null,
                hasPassword: Boolean(user.password),
                isActive: user.isActive,
                isBlocked: user.isBlocked,
            },
        });
    } catch (error) {
        console.error("Get Admin Profile Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Failed to get profile" },
            { status: 500 }
        );
    }
}
