import { NextResponse } from "next/server";
import { dbConnect, isDatabaseConnectionError } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";
import { getProfileImageSource } from "@/lib/profileImage";

export async function GET(request) {
    try {
        const decoded = await verifyToken(request);

        if (!decoded?.id) {
            return NextResponse.json(
                { success: false, message: "Authentication required." },
                { status: 401 }
            );
        }

        await dbConnect();
        const user = await User.findById(decoded.id)
            .select(
                "fullName email role profileImage profileImageSource googleId isEmailVerified phoneNumber gender dateOfBirth addresses authProvider lastLogin isActive isBlocked createdAt +password"
            )
            .lean();

        if (!user || user.role !== "user" || user.isActive === false || user.isBlocked) {
            return NextResponse.json(
                { success: false, message: "User account not found or inactive." },
                { status: 403 }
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
                addresses: (user.addresses || []).map((address) => ({
                    _id: address._id.toString(),
                    fullName: address.fullName,
                    phoneNumber: address.phoneNumber,
                    alternatePhone: address.alternatePhone,
                    houseNo: address.houseNo,
                    street: address.street,
                    landmark: address.landmark,
                    area: address.area,
                    city: address.city,
                    state: address.state,
                    pincode: address.pincode,
                    country: address.country,
                    addressType: address.addressType,
                    isDefault: address.isDefault,
                })),
                authProvider: user.authProvider,
                hasPassword: Boolean(user.password),
                lastLogin: user.lastLogin?.toISOString() || null,
                createdAt: user.createdAt?.toISOString() || null,
            },
        });
    } catch (error) {
        console.error("Get User Profile Error:", error);

        if (isDatabaseConnectionError(error)) {
            return NextResponse.json(
                { success: false, message: "Database is unavailable. Please try again later." },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { success: false, message: "Failed to get user profile." },
            { status: 500 }
        );
    }
}