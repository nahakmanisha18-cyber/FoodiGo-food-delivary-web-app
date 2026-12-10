import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Header from "@/Components/Admin/Header/Header";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { dbConnect, isDatabaseConnectionError } from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { verifyJwtToken } from "@/lib/verifyToken";
import { getProfileImageSource } from "@/lib/profileImage";

async function AdminRouteGuard({ children }) {
    await connection();

    const cookieStore = await cookies();
    const token = cookieStore.get("TOKEN")?.value;
    const tokenUser = verifyJwtToken(token);

    if (!tokenUser?.id) {
        redirect("/login");
    }

    let user;

    try {
        await dbConnect();
        user = await User.findById(tokenUser.id)
            .select(
                "fullName email role profileImage profileImageSource googleId isEmailVerified phoneNumber gender dateOfBirth authProvider lastLogin isActive isBlocked createdAt +password"
            )
            .lean();
    } catch (error) {
        if (!isDatabaseConnectionError(error)) {
            throw error;
        }

        console.error("Admin route database connection failed:", error);

        return (
            <main role="alert" style={{ maxWidth: 680, margin: "80px auto", padding: 24 }}>
                <h1>Database connection unavailable</h1>
                <p>
                    The admin area could not verify your account because MongoDB did
                    not respond. Check that your database is running, its network
                    access allows this server, and the MONGO_URI is correct.
                </p>
                <a href="/admin/slider">Try again</a>
            </main>
        );
    }

    if (!user || user.isActive === false || user.isBlocked) {
        redirect("/login");
    }

    if (user.role !== "admin") {
        redirect("/");
    }

    const safeUser = {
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
    };

    return <Header user={safeUser}>{children}</Header>;
}

export default function AdminLayout({ children }) {
    return (
        <Suspense
            fallback={<LoadingOverlay isOpen message="Loading..." />}
        >
            <AdminRouteGuard>{children}</AdminRouteGuard>
        </Suspense>
    );
}
