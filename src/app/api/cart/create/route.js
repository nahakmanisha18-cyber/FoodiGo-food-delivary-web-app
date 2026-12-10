
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";

import Cart from "@/lib/model/cart";
import Product from "@/lib/model/product";
import ProductOption from "@/lib/model/productOption";

const getUserId = (decoded) =>
    decoded?.id || decoded?._id || decoded?.userId;

export async function POST(request) {
    try {
        await dbConnect();

        const decoded = verifyToken(request);
        const userId = getUserId(decoded);

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return NextResponse.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 }
            );
        }

        const body = await request.json();

        const {
            productId,
            variantId = null,
            addOnIds = [],
            quantity = 1,
        } = body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return NextResponse.json(
                { success: false, message: "Invalid product ID" },
                { status: 400 }
            );
        }

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Array.isArray(addOnIds)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid quantity or add-ons" },
                { status: 400 }
            );
        }

        const product = await Product.findOne({
            _id: productId,
            status: "active",
            isAvailable: true,
        });

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product Not Available" },
                { status: 404 }
            );
        }

        const availableStock = Number(product.stockQuantity) || 0;
        if (availableStock < 1) {
            return NextResponse.json(
                { success: false, message: "Product Not Available" },
                { status: 409 }
            );
        }

        let cart = await Cart.findOne({ user: userId });
        const productQuantityInCart = cart
            ? cart.items.reduce(
                (sum, item) =>
                    item.product.toString() === productId
                        ? sum + item.quantity
                        : sum,
                0
            )
            : 0;
        const stockRemaining = availableStock - productQuantityInCart;

        if (quantity > stockRemaining) {
            return NextResponse.json(
                {
                    success: false,
                    message: stockRemaining > 0
                        ? `Only ${stockRemaining} item${stockRemaining === 1 ? "" : "s"} left in stock.`
                        : "Product Not Available",
                },
                { status: 409 }
            );
        }

        const options = await ProductOption.findOne({
            product: productId,
            status: "active",
        });

        const productOriginalPrice = Number(product.price);
        const productDiscountPrice = Number(product.discountPrice);
        const hasProductDiscount =
            productDiscountPrice > 0 &&
            productDiscountPrice < productOriginalPrice;
        const basePrice = hasProductDiscount
            ? productDiscountPrice
            : productOriginalPrice;

        let selectedVariant = {
            variantId: "",
            name: "",
            price: 0,
            originalPrice: 0,
        };
        let selectedAddOns = [];

        if (variantId) {
            if (!options) {
                return NextResponse.json(
                    { success: false, message: "Product options not found" },
                    { status: 400 }
                );
            }

            const variant = options.variants.id(variantId);

            if (!variant || !variant.isAvailable) {
                return NextResponse.json(
                    { success: false, message: "Selected variant is unavailable" },
                    { status: 400 }
                );
            }

            const variantPrice = hasProductDiscount
                ? Math.round(
                    (Number(variant.price) *
                        (productDiscountPrice / productOriginalPrice)) *
                    100
                ) / 100
                : Number(variant.price);

            selectedVariant = {
                variantId: String(variant._id),
                name: variant.name,
                price: variantPrice,
                originalPrice: Number(variant.price),
            };
        }

        if (addOnIds.length > 0) {
            if (!options) {
                return NextResponse.json(
                    { success: false, message: "Product options not found" },
                    { status: 400 }
                );
            }

            const uniqueAddOnIds = [...new Set(addOnIds.map(String))];

            if (
                uniqueAddOnIds.some(
                    (id) => !mongoose.Types.ObjectId.isValid(id)
                )
            ) {
                return NextResponse.json(
                    { success: false, message: "Invalid add-on ID" },
                    { status: 400 }
                );
            }

            selectedAddOns = uniqueAddOnIds.map((id) => {
                const addOn = options.addOns.id(id);

                if (!addOn || !addOn.isAvailable) {
                    throw new Error("One or more selected add-ons are unavailable");
                }

                return {
                    addOnId: String(addOn._id),
                    name: addOn.name,
                    price: addOn.price,
                };
            });
        }

        const toPaise = (amount) => Math.round(Number(amount) * 100);
        const unitPricePaise =
            toPaise(variantId ? selectedVariant.price : basePrice) +
            selectedAddOns.reduce(
                (sum, item) => sum + toPaise(item.price),
                0
            );
        const itemTotal =
            (unitPricePaise * quantity) / 100;

        if (!cart) {
            cart = new Cart({
                user: userId,
                items: [],
            });
        }

        // Same product + same options = increase quantity
        const sameItem = cart.items.find((item) => {
            const existingAddOns = item.selectedAddOns
                .map((addon) => addon.name)
                .sort();

            const newAddOns = selectedAddOns
                .map((addon) => addon.name)
                .sort();

            return (
                item.product.toString() === productId &&
                (item.selectedVariant?.variantId
                    ? item.selectedVariant.variantId === selectedVariant.variantId
                    : item.selectedVariant?.name === selectedVariant.name) &&
                JSON.stringify(existingAddOns) ===
                JSON.stringify(newAddOns)
            );
        });

        if (sameItem) {
            sameItem.quantity += quantity;
            sameItem.totalPrice =
                (unitPricePaise * sameItem.quantity) / 100;
        } else {
            cart.items.push({
                product: product._id,
                productName: product.name,
                image: product.image,
                basePrice,
                stockQuantity: availableStock,
                selectedVariant,
                selectedAddOns,
                quantity,
                totalPrice: itemTotal,
            });
        }

        cart.subtotal = cart.items.reduce(
            (sum, item) => sum + item.totalPrice,
            0
        );

        cart.totalItems = cart.items.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        await cart.save();

        return NextResponse.json(
            {
                success: true,
                message: "Product added to cart successfully",
                cart,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create Cart Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to add product to cart",
            },
            { status: 500 }
        );
    }
}
