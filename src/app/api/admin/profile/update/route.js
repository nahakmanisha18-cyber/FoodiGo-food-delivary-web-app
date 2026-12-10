import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";
import { getProfileImageSource } from "@/lib/profileImage";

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

        const body = await request.json();
        const fullName =
            typeof body.fullName === "string" ? body.fullName.trim() : "";
        const phoneNumber =
            typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
        const gender = body.gender;
        const profileImage =
            typeof body.profileImage === "string" ? body.profileImage.trim() : "";
        let dateOfBirth = null;

        if (!fullName || fullName.length > 100) {
            return NextResponse.json(
                { success: false, message: "Name is required and must be under 100 characters" },
                { status: 400 }
            );
        }

        if (phoneNumber.length > 30) {
            return NextResponse.json(
                { success: false, message: "Phone number must be under 30 characters" },
                { status: 400 }
            );
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return NextResponse.json(
                { success: false, message: "Please select a valid gender" },
                { status: 400 }
            );
        }

        if (profileImage && !profileImage.startsWith("https://")) {
            return NextResponse.json(
                { success: false, message: "Please provide a valid profile image URL" },
                { status: 400 }
            );
        }

        if (body.dateOfBirth) {
            dateOfBirth = new Date(body.dateOfBirth);
            if (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > new Date()) {
                return NextResponse.json(
                    { success: false, message: "Please provide a valid date of birth" },
                    { status: 400 }
                );
            }
        }

        await dbConnect();
        const user = await User.findByIdAndUpdate(
            decoded.id,
            {
                $set: {
                    fullName,
                    phoneNumber,
                    gender,
                    dateOfBirth,
                    profileImage,
                    ...(body.profileImageChanged === true
                        ? { profileImageSource: "custom" }
                        : {}),
                },
            },
            { new: true, runValidators: true }
        )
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
            message: "Profile updated successfully",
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
        console.error("Update Admin Profile Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Failed to update profile" },
            { status: 500 }
        );
    }
}
