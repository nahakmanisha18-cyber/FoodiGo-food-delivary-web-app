import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import Category from "@/lib/model/category";
import Product from "@/lib/model/product";
import Slider from "@/lib/model/slider";
import User from "@/lib/model/user";
import { verifyToken } from "@/lib/verifyToken";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(request) {
    try {
        const decoded = await verifyToken(request);
        const role = String(decoded?.role || "").toLowerCase();

        if (!decoded) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        if (role !== "admin" && decoded.isAdmin !== true) {
            return NextResponse.json(
                { success: false, message: "Only admin can search admin data" },
                { status: 403 }
            );
        }

        const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80) || "";
        if (query.length < 2) {
            return NextResponse.json({ success: true, results: [] });
        }

        await dbConnect();
        const matcher = new RegExp(escapeRegex(query), "i");
        const [products, categories, sliders, users] = await Promise.all([
            Product.find({
                $or: [{ name: matcher }, { slug: matcher }, { description: matcher }],
            })
                .select("name slug price discountPrice foodType status")
                .populate("category", "name")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
            Category.find({
                $or: [{ name: matcher }, { slug: matcher }, { description: matcher }],
            })
                .select("name slug status")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
            Slider.find({
                $or: [{ title: matcher }, { description: matcher }, { buttonText: matcher }],
            })
                .select("title description status")
                .sort({ createdAt: -1 })
                .limit(4)
                .lean(),
            User.find({
                role: { $ne: "admin" },
                $or: [{ fullName: matcher }, { email: matcher }, { phoneNumber: matcher }],
            })
                .select("fullName email role isActive isBlocked")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
        ]);

        const results = [
            ...products.map((product) => ({
                id: product._id.toString(),
                type: "Product",
                title: product.name,
                subtitle: [
                    `₹${product.discountPrice ?? product.price}`,
                    product.foodType || "Veg",
                    product.category?.name,
                ]
                    .filter(Boolean)
                    .join(" · "),
                href: `/admin/products/form?id=${product._id}`,
            })),
            ...categories.map((category) => ({
                id: category._id.toString(),
                type: "Category",
                title: category.name,
                subtitle: `${category.status === "active" ? "Active" : "Inactive"} category`,
                href: `/admin/categories/form?id=${category._id}`,
            })),
            ...sliders.map((slider) => ({
                id: slider._id.toString(),
                type: "Slider",
                title: slider.title,
                subtitle: slider.description,
                href: `/admin/slider/form?id=${slider._id}`,
            })),
            ...users.map((user) => ({
                id: user._id.toString(),
                type: "User",
                title: user.fullName,
                subtitle: user.email,
                href: "/admin/users",
            })),
        ];

        return NextResponse.json({ success: true, results });
    } catch (error) {
        console.error("Admin Global Search Error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to search admin data" },
            { status: 500 }
        );
    }
}
