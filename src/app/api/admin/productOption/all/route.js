
import { NextResponse } from "next/server";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import ProductOption from "@/lib/model/productOption";

export async function GET(request) {
    try {
        await dbConnect();

        const user = await verifyToken(request);

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const isAdmin =
            String(user.role || "").toLowerCase() === "admin" ||
            user.isAdmin === true;

        if (!isAdmin) {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        const productOptions = await ProductOption.find()
            .populate("product", "name image price category")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            count: productOptions.length,
            productOptions,
        });
    } catch (error) {
        console.error("Get Product Options Error:", error);

        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }
}
