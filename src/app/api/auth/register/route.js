
import {
    dbConnect,
    isDatabaseConnectionError,
} from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(req) {
    try {
        await dbConnect();

        const body = await req.json();

        const { fullName, email, password, confirmPassword } = body;

        // Check Required Fields
        if (!fullName?.trim() || !email?.trim() || !password || !confirmPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All fields are required",
                },
                { status: 400 }
            );
        }

        // Check Existing User
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase(),
        });

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Account already exists. Please log in.",
                },
                { status: 409 }
            );
        }

        // Full name validation
        if (fullName.trim().length < 3) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Full name must be at least 3 characters",
                },
                { status: 400 }
            );
        }

        // Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid email address",
                },
                { status: 400 }
            );
        }

        // Password Validation
        if (password.length < 8) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Password must be at least 8 characters",
                },
                { status: 400 }
            );
        }

        // Confirm Password
        if (password !== confirmPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Passwords do not match",
                },
                { status: 400 }
            );
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User
        const user = await User.create({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
        });

        // Remove Password
        const userData = user.toObject();
        delete userData.password;

        return NextResponse.json(
            {
                success: true,
                user: userData,
                message: "Register Success",
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Register API Error:", error);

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
            {
                success: false,
                message: error.code === 11000
                    ? "Email already registered. Please log in."
                    : error.message,
            },
            {
                status: error.code === 11000 ? 409 : 500,
            }
        );
    }
}
