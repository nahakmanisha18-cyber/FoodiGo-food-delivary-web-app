"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { createCart } from "@/redux/action/cartAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";

export default function FoodCard({ product, onAddToCart, onToggleWishlist, isWishlisted = false }) {
    const dispatch = useDispatch();
    const cart = useSelector((state) => state.cartstore.cart);
    const { showError, showSuccess } = useFeedback();
    const [wishlist, setWishlist] = useState(isWishlisted);
    const [isAddingToCart, setIsAddingToCart] = useState(false);

    if (!product) return null;

    const {
        _id,
        name,
        image,
        price,
        discountPrice,
        stockQuantity,
        isAvailable,
        foodType = "veg",
        rating = 4.5,
        ratingCount = "1.5k",
        slug,
    } = product;

    // Calculate display prices: discountPrice is the active selling price if provided and lower than regular price
    const hasDiscount = discountPrice && Number(discountPrice) > 0 && Number(discountPrice) < Number(price);
    const sellingPrice = hasDiscount ? discountPrice : price;
    const originalPrice = hasDiscount ? price : null;

    const isVeg = String(foodType).toLowerCase() === "veg";
    const availableStock = Math.max(0, Number(stockQuantity) || 0);
    const quantityInCart = (cart?.items || []).reduce((total, item) => {
        const itemProductId =
            item.product && typeof item.product === "object"
                ? item.product._id
                : item.product;
        return String(itemProductId) === String(_id)
            ? total + Number(item.quantity || 0)
            : total;
    }, 0);
    const canAddToCart =
        isAvailable !== false && availableStock - quantityInCart > 0;

    const handleWishlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlist((prev) => !prev);
        if (onToggleWishlist) {
            onToggleWishlist(product);
        }
    };

    const handleAddToCartClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onAddToCart) {
            onAddToCart(product);
            return;
        }

        setIsAddingToCart(true);
        try {
            const result = await dispatch(
                createCart({ productId: _id, quantity: 1 })
            ).unwrap();
            showSuccess(result.message || "Product added to cart.");
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not add this product to your cart."
            );
        } finally {
            setIsAddingToCart(false);
        }
    };

    return (
        <div className="food-card">
            {/* Top Media / Image Container */}
            <div className="food-card-media">
                <Link
                    href={`/user/productDetail/${slug || _id}`}
                    className="food-card-img-link"
                >
                    <img
                        src={image || "/placeholder-food.png"}
                        alt={name || "Food Item"}
                        className="food-card-image"
                        loading="lazy"
                    />
                </Link>

                {/* Food Type Badge (Veg / Non-Veg) */}
                {/* <span className={`food-card-badge ${isVeg ? "badge-veg" : "badge-nonveg"}`}>
                    {isVeg ? "Veg" : "Non-Veg"}
                </span> */}

                {/* Wishlist Button */}
                <button
                    type="button"
                    className={`food-card-wishlist ${wishlist ? "active" : ""}`}
                    onClick={handleWishlistClick}
                    aria-label="Add to wishlist"
                >
                    {/* <i class="fa-regular fa-heart"></i>
                    <i class="fa-solid fa-heart"></i> */}
                    <i className={wishlist ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                </button>
            </div>

            {/* Card Content */}
            <div className="food-card-content">
                <Link
                    href={`/user/productDetail/${slug || _id}`}
                    className="food-card-title-link"
                >
                    <h3 className="food-card-title" title={name}>
                        {name}
                    </h3>
                </Link>

                {/* Rating */}
                <div className="food-card-rating">
                    <i className="bi bi-star-fill food-card-star"></i>
                    <span className="food-card-rating-num">{rating || "4.5"}</span>
                    <span className="food-card-rating-count">({ratingCount || "1.2k"})</span>
                </div>

                {/* Price */}
                <div className="food-card-price-row">
                    <span className="food-card-current-price">₹{sellingPrice}</span>
                    {originalPrice && (
                        <span className="food-card-original-price">₹{originalPrice}</span>
                    )}
                </div>

                {/* Add to Cart Button */}
                <button
                    type="button"
                    className="food-card-add-btn"
                    onClick={handleAddToCartClick}
                    disabled={isAddingToCart || !canAddToCart}
                >
                    <i className={`bi ${canAddToCart ? "bi-cart3" : "bi-exclamation-circle"}`}></i>
                    <span>
                        {isAddingToCart
                            ? "Adding..."
                            : canAddToCart
                                ? "Add to Cart"
                                : "Product Not Available"}
                    </span>
                </button>
            </div>
        </div>
    );
}
