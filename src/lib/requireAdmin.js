import { verifyToken } from "@/lib/verifyToken";

export const requireAdmin = async (request) => {
    const decoded = await verifyToken(request);
    if (!decoded) {
        return { error: "Unauthorized access.", status: 401 };
    }

    const role = String(decoded.role || "").toLowerCase();
    if (role !== "admin" && decoded.isAdmin !== true) {
        return { error: "Only admin can manage delivery areas.", status: 403 };
    }

    return { decoded };
};
