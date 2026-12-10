
import {
    dbConnect,
    isDatabaseConnectionError,
} from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { isGoogleProfileImage } from "@/lib/profileImage";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

export async function POST(req) {
    try {
        const jwtSecret = process.env.JWT_SECRET;
        const googleClientId = process.env.GOOGLE_CLIENT_ID;

        if (!jwtSecret || !googleClientId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Server configuration error.",
                },
                { status: 500 }
            );
        }

        await dbConnect();

        const body = await req.json();
        const { credential } = body;

        if (!credential) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Google credential is required.",
                },
                { status: 400 }
            );
        }

        // 1. Verify Google ID Token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: googleClientId,
        });

        const googleUser = ticket.getPayload();

        if (
            !googleUser ||
            !googleUser.sub ||
            !googleUser.email ||
            googleUser.email_verified !== true
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Google account verification failed.",
                },
                { status: 401 }
            );
        }

        const googleId = googleUser.sub;
        const email = googleUser.email.trim().toLowerCase();

        const fullName =
            googleUser.name?.trim() ||
            email.split("@")[0];

        const profileImage = googleUser.picture || "";
        const imageSource = (account) =>
            account.profileImageSource ||
            (isGoogleProfileImage(account.profileImage) ? "google" : "");

        // 2. Find existing Google account
        let user = await User.findOne({ googleId });
        let shouldSaveUser = false;

        // 3. If Google account is not found,
        // check whether the email already exists
        if (!user) {
            user = await User.findOne({ email });

            if (user) {
                // Link Google to the existing account.
                // Never change its existing role/password.
                if (
                    user.googleId &&
                    user.googleId !== googleId
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message:
                                "This email is linked to another Google account.",
                        },
                        { status: 409 }
                    );
                }

                user.googleId = googleId;
                user.isEmailVerified = true;

                if (user.profileImage && !user.profileImageSource) {
                    user.profileImageSource = isGoogleProfileImage(user.profileImage)
                        ? "google"
                        : "custom";
                }

                if (profileImage && imageSource(user) !== "custom") {
                    user.profileImage = profileImage;
                    user.profileImageSource = "google";
                }

                if (!user.fullName && fullName) {
                    user.fullName = fullName;
                }

                user.lastLogin = new Date();

                await user.save();
            } else {
                // 4. Create new Google user
                user = await User.create({
                    fullName,
                    email,
                    googleId,
                    authProvider: "google",
                    profileImage,
                    profileImageSource: profileImage ? "google" : "",
                    isEmailVerified: true,
                    lastLogin: new Date(),

                    // Never accept role from Google request
                    role: "user",
                });
            }
        } else {
            if (user.profileImage && !user.profileImageSource) {
                user.profileImageSource = isGoogleProfileImage(user.profileImage)
                    ? "google"
                    : "custom";
                shouldSaveUser = true;
            }

            if (profileImage && imageSource(user) !== "custom") {
                user.profileImage = profileImage;
                user.profileImageSource = "google";
                shouldSaveUser = true;
            }

            if (!user.isEmailVerified) {
                user.isEmailVerified = true;
                shouldSaveUser = true;
            }
        }

        // 5. Account status check
        if (user.isBlocked || user.isActive === false) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Your account is currently inactive or blocked.",
                },
                { status: 403 }
            );
        }

        // 6. Update login activity
        if (!user.lastLogin) {
            user.lastLogin = new Date();
            shouldSaveUser = true;
        }

        if (shouldSaveUser) {
            await user.save();
        }

        // 7. Generate FoodiGo JWT
        const token = jwt.sign(
            {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            jwtSecret,
            { expiresIn: "7d" }
        );

        // 8. Remove password from response
        const userData = user.toObject();

        delete userData.password;

        // 9. Set TOKEN cookie
        const response = NextResponse.json(
            {
                success: true,
                user: userData,
                message: "Google login successful.",
            },
            { status: 200 }
        );

        response.cookies.set("TOKEN", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60,
        });

        return response;

    } catch (error) {
        console.error("Google Login API Error:", error);

        if (error?.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This Google account is already linked to another user.",
                },
                { status: 409 }
            );
        }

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
                message:
                    "Google login failed. Please try again.",
            },
            { status: 500 }
        );
    }
}
