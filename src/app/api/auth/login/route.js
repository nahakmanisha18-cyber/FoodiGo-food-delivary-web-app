import {
    dbConnect,
    isDatabaseConnectionError,
} from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            return NextResponse.json(
                { success: false, message: "Server configuration error." },
                { status: 500 }
            );
        }

        await dbConnect();

        const body = await req.json();
        const { email, password } = body;

        if (!email?.trim() || !password) {
            return NextResponse.json(
                { success: false, message: "Email and password are required." },
                { status: 400 }
            );
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select("+password");

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password." },
                { status: 401 }
            );
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password." },
                { status: 401 }
            );
        }

        if (user.isBlocked || user.isActive === false) {
            return NextResponse.json(
                { success: false, message: "Your account is currently inactive or blocked." },
                { status: 403 }
            );
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            jwtSecret,
            { expiresIn: "7d" }
        );

        // Remove password from response
        const userData = user.toObject();
        delete userData.password;

        // Create response
        const response = NextResponse.json(
            {
                success: true,
                user: userData,
                message: "Login successful.",
            },
            { status: 200 }
        );

        // Save JWT in HttpOnly Cookie
        response.cookies.set("TOKEN", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60,
        });

        return response;

    } catch (error) {
        console.error("Login API Error:", error);

        if (isDatabaseConnectionError(error)) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Database is unavailable. Check that your MongoDB Atlas cluster is running, this server's IP is allowed in Network Access, and MONGO_URI is correct.",
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { success: false, message: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
}