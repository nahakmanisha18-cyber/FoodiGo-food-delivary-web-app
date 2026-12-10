import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";

export async function GET(request) {
    try {
        const decoded = await verifyToken(request);
        const role = String(decoded?.role || "").toLowerCase();

        if (!decoded) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        if (role !== "admin" && decoded.isAdmin !== true) {
            return NextResponse.json(
                { success: false, message: "Only admin can view users" },
                { status: 403 }
            );
        }

        await dbConnect();
        const users = await User.find({})
            .select(
                "fullName email phoneNumber profileImage role authProvider isActive isBlocked isEmailVerified createdAt"
            )
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({
            success: true,
            message: "Users fetched successfully",
            count: users.length,
            users: users.map((user) => ({
                ...user,
                _id: user._id.toString(),
            })),
        });
    } catch (error) {
        console.error("Fetch Users Error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch users" },
            { status: 500 }
        );
    }
}
