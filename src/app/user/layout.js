import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { UserDashboardShell } from "@/Components/User/Dashboard/UserDashboardShell";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { dbConnect, isDatabaseConnectionError } from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { verifyJwtToken } from "@/lib/verifyToken";
import { getProfileImageSource } from "@/lib/profileImage";

async function UserRoute({ children }) {
    await connection();

    const cookieStore = await cookies();
    const tokenUser = verifyJwtToken(cookieStore.get("TOKEN")?.value);

    if (!tokenUser?.id) {
        redirect("/login");
    }

    let account;
    try {
        await dbConnect();
        account = await User.findById(tokenUser.id)
            .select(
                "fullName email role profileImage profileImageSource googleId isEmailVerified phoneNumber gender dateOfBirth authProvider lastLogin createdAt isActive isBlocked"
            )
            .lean();
    } catch (error) {
        if (!isDatabaseConnectionError(error)) {
            throw error;
        }

        console.error("User route database connection failed:", error);

        return (
            <main role="alert" className="user-route-error">
                <h1>Account temporarily unavailable</h1>
                <p>
                    We could not verify your account because the database did not
                    respond. Please try again in a moment.
                </p>
            </main>
        );
    }

    if (!account || account.isActive === false || account.isBlocked) {
        redirect("/login");
    }

    if (account.role !== "user") {
        redirect("/admin");
    }

    const user = {
        id: account._id.toString(),
        name: account.fullName,
        email: account.email,
        role: account.role,
        profileImage: account.profileImage,
        profileImageSource: getProfileImageSource(account),
        isEmailVerified: account.isEmailVerified,
        phoneNumber: account.phoneNumber,
        gender: account.gender,
        dateOfBirth: account.dateOfBirth?.toISOString() || null,
        authProvider: account.authProvider,
        lastLogin: account.lastLogin?.toISOString() || null,
        createdAt: account.createdAt?.toISOString() || null,
    };

    return <UserDashboardShell user={user}>{children}</UserDashboardShell>;
}

export default function UserLayout({ children }) {
    return (
        <Suspense fallback={<LoadingOverlay isOpen message="Loading account..." />}>
            <UserRoute>{children}</UserRoute>
        </Suspense>
    );
}