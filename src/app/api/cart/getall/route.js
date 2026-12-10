
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import Cart from "@/lib/model/cart";

const getUserId = (decoded) =>
    decoded?.id || decoded?._id || decoded?.userId;

export async function GET(request) {
    try {
        await dbConnect();

        const decoded = verifyToken(request);
        const userId = getUserId(decoded);

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const role = String(decoded?.role || "").toLowerCase();

        const isAdmin =
            role === "admin" || decoded?.isAdmin === true;

        if (!isAdmin) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required",
                },
                { status: 403 }
            );
        }

        const carts = await Cart.find()
            .populate("user", "profileName email")
            .populate(
                "items.product",
                "name slug image price discountPrice"
            )
            .sort({ updatedAt: -1 })
            .lean();

        return NextResponse.json(
            {
                success: true,
                message: "All carts fetched successfully",
                count: carts.length,
                carts,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get All Carts Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch all carts",
            },
            { status: 500 }
        );
    }
}
