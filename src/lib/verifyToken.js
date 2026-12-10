import jwt from "jsonwebtoken";

// API routes: Authorization header se token verify
export const verifyToken = (req) => {
    try {
        const authHeader = req.headers.get("authorization");
        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.slice("Bearer ".length)
            : req.cookies?.get("TOKEN")?.value;

        if (!token || !process.env.JWT_SECRET) {
            return null;
        }

        return jwt.verify(token, process.env.JWT_SECRET);

    } catch (error) {
        return null;
    }
};

// Server Component: direct token verify
export const verifyJwtToken = (token) => {
    try {
        if (!token || !process.env.JWT_SECRET) {
            return null;
        }

        return jwt.verify(token, process.env.JWT_SECRET);

    } catch (error) {
        return null;
    }
};