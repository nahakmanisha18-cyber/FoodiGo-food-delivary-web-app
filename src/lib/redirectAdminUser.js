import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
    dbConnect,
    isDatabaseConnectionError,
} from "@/lib/dbConnect";
import User from "@/lib/model/user";
import { verifyJwtToken } from "@/lib/verifyToken";

export async function redirectAuthenticatedUserToDashboard() {
    await connection();
    const cookieStore = await cookies();
    const tokenUser = verifyJwtToken(cookieStore.get("TOKEN")?.value);

    if (
        !tokenUser?.id ||
        !["admin", "user"].includes(String(tokenUser.role || "").toLowerCase())
    ) {
        return;
    }

    let account;
    try {
        await dbConnect();
        account = await User.findById(tokenUser.id)
            .select("role isActive isBlocked")
            .lean();
    } catch (error) {
        if (!isDatabaseConnectionError(error)) {
            throw error;
        }

        console.error("Login/register account redirect check failed:", error);
        return;
    }

    const role = String(account?.role || "").toLowerCase();
    if (
        !account ||
        role !== String(tokenUser.role).toLowerCase() ||
        account.isActive === false ||
        account.isBlocked
    ) {
        return;
    }

    redirect(role === "admin" ? "/admin" : "/user");
}
