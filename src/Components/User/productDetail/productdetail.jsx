
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    getProductOptionDetails,
} from "@/redux/action/productOptionAction";
import {
    getProductDetails,
    getAllProducts,
} from "@/redux/action/productAction";
import { createCart } from "@/redux/action/cartAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";

import FoodCard from "@/Components/Common/FoodCard";

import "./productdetail.css";

const formatPrice = (amount) => Math.trunc(Number(amount)).toFixed(2);

export default function ProductDetail() {
    const params = useParams();
    const dispatch = useDispatch();
    const { showError, showSuccess } = useFeedback();

    const productId = params?.id;

    const {
        productDetails,
        products = [],
        isFetching,
        isError,
        errorMessage,
    } = useSelector((state) => state.productstore);
    const cart = useSelector((state) => state.cartstore.cart);

    const [selectedImage, setSelectedImage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [isAddingToCart, setIsAddingToCart] = useState(false);

    const [productOption, setProductOption] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedAddOns, setSelectedAddOns] = useState([]);

    useEffect(() => {
        if (productId) {
            dispatch(getProductDetails(productId));
        }
    }, [dispatch, productId]);

    useEffect(() => {
        if (productDetails && products.length === 0) {
            dispatch(getAllProducts());
        }
    }, [dispatch, productDetails, products.length]);

    useEffect(() => {
        if (!productId) return;

        const fetchProductData = async () => {
            try {
                const response = await dispatch(
                    getProductOptionDetails(productId)
                ).unwrap();

                const optionData = response.productOption;

                setProductOption(optionData);

                const firstAvailableVariant =
                    optionData?.variants?.find(
                        (item) => item.isAvailable
                    );

                setSelectedVariant(firstAvailableVariant?._id || null);

            } catch (error) {
                console.error("Product options fetch error:", error);
                setProductOption(null);
            }
        };

        fetchProductData();
    }, [dispatch, productId]);

    const handleAddOnChange = (addOnId) => {
        setSelectedAddOns((prev) =>
            prev.includes(addOnId)
                ? prev.filter((id) => id !== addOnId)
                : [...prev, addOnId]
        );
    };

    // Set main image when product loads
    useEffect(() => {
        if (productDetails) {
            setSelectedImage(
                productDetails.image || "/placeholder-food.png"
            );
            setQuantity(1);
        }
    }, [productDetails]);



    // Product gallery images
    const galleryImages = useMemo(() => {
        if (!productDetails) return [];

        return [
            productDetails.image,
            ...(productDetails.images || []),
        ].filter(
            (image, index, array) =>
                image && array.indexOf(image) === index
        );
    }, [productDetails]);

    // Related products
    const relatedProducts = useMemo(() => {
        if (!productDetails || !products.length) return [];

        const currentCategory =
            productDetails.category?._id ||
            productDetails.category;

        const otherProducts = products.filter(
            (item) =>
                item._id !== productDetails._id &&
                item.status === "active" &&
                item.isAvailable !== false
        );

        const sameCategory = otherProducts.filter((item) => {
            const categoryId =
                item.category?._id || item.category;

            return String(categoryId) === String(currentCategory);
        });

        const remainingProducts = otherProducts.filter(
            (item) => !sameCategory.includes(item)
        );

        return [...sameCategory, ...remainingProducts].slice(0, 8);
    }, [productDetails, products]);

    if (isFetching && !productDetails) {
        return (
            <div className="product-detail-loading">
                <div className="product-detail-spinner"></div>
                <p>Loading delicious food...</p>
            </div>
        );
    }

    if (isError || !productDetails) {
        return (
            <div className="product-detail-error">
                <i className="bi bi-exclamation-circle"></i>
                <h2>Product Not Found</h2>
                <p>
                    {errorMessage ||
                        "Sorry, this product is not available."}
                </p>
                <Link href="/dashboard" className="detail-back-btn">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    const {
        name,
        description,
        price,
        discountPrice,
        foodType,
        preparationTime,
        ingredients = [],
        category,
        rating = 0,
        numReviews = 0,
        isAvailable,
        stockQuantity,
    } = productDetails;

    const isVeg = String(foodType).toLowerCase() === "veg";
    const productStock = Math.max(0, Number(stockQuantity) || 0);
    const productQuantityInCart = (cart?.items || []).reduce((total, item) => {
        const itemProductId =
            item.product && typeof item.product === "object"
                ? item.product._id
                : item.product;
        return String(itemProductId) === String(productDetails._id)
            ? total + Number(item.quantity || 0)
            : total;
    }, 0);
    const maxAddableQuantity = Math.max(
        0,
        productStock - productQuantityInCart
    );
    const canAddProduct =
        isAvailable && productStock > 0 && maxAddableQuantity > 0;

    const handleQuantityChange = (type) => {
        setQuantity((prev) => {
            if (type === "increase") {
                return Math.min(prev + 1, maxAddableQuantity);
            }
            return Math.max(1, prev - 1);
        });
    };

    const availableVariants =
        productOption?.variants?.filter(
            (item) => item.isAvailable
        ) || [];

    const availableAddOns =
        productOption?.addOns?.filter(
            (item) => item.isAvailable
        ) || [];

    const selectedVariantData = availableVariants.find(
        (item) => item._id === selectedVariant
    );

    const productOriginalPrice = Number(price);
    const productDiscountPrice = Number(discountPrice);
    const hasProductDiscount =
        productDiscountPrice > 0 &&
        productDiscountPrice < productOriginalPrice;
    const productDiscountRate = hasProductDiscount
        ? productDiscountPrice / productOriginalPrice
        : 1;
    const originalBasePrice = selectedVariantData
        ? Number(selectedVariantData.price)
        : productOriginalPrice;
    const basePrice = selectedVariantData
        ? Math.round(originalBasePrice * productDiscountRate * 100) / 100
        : hasProductDiscount
            ? productDiscountPrice
            : productOriginalPrice;
    const hasDiscount = hasProductDiscount && basePrice < originalBasePrice;
    const savings = hasDiscount
        ? originalBasePrice - basePrice
        : 0;
    const discountPercent = hasDiscount
        ? Math.round((savings / originalBasePrice) * 100)
        : 0;

    const renderVariantPrice = (price) => {
        const originalPrice = Number(price);
        const discountedPrice = hasProductDiscount
            ? Math.round(originalPrice * productDiscountRate * 100) / 100
            : originalPrice;
        const hasVariantDiscount =
            hasProductDiscount && discountedPrice < originalPrice;

        return (
            <span className="variant-pricing">
                <strong>
                    ₹{formatPrice(hasVariantDiscount ? discountedPrice : originalPrice)}
                </strong>
                {hasVariantDiscount && (
                    <>
                        <del>₹{formatPrice(originalPrice)}</del>
                        <small>
                            {Math.round(
                                ((originalPrice - discountedPrice) / originalPrice) * 100
                            )}% OFF
                        </small>
                    </>
                )}
            </span>
        );
    };

    const selectedAddOnData = availableAddOns.filter(
        (item) => selectedAddOns.includes(item._id)
    );

    const toPaise = (amount) => Math.round(Number(amount) * 100);
    const unitTotalPaise =
        toPaise(basePrice) +
        selectedAddOnData.reduce(
            (total, item) => total + toPaise(item.price),
            0
        );
    const grandTotal = (unitTotalPaise * quantity) / 100;

    const handleAddToCart = async () => {
        setIsAddingToCart(true);
        try {
            const result = await dispatch(
                createCart({
                    productId: productDetails._id,
                    variantId: selectedVariant,
                    addOnIds: selectedAddOns,
                    quantity,
                })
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
        <main className="product-detail-page">

            
            {/* MAIN PRODUCT DETAILS */}
            <section className="product-detail-main">

                {/* LEFT: IMAGE GALLERY */}
                <div className="product-detail-gallery">

                    <div className="product-main-image">
                        <img
                            src={
                                selectedImage ||
                                "/placeholder-food.png"
                            }
                            alt={name}
                        />

                        {hasDiscount && (
                            <span className="product-detail-discount">
                                Save ₹{formatPrice(savings)}
                            </span>
                        )}

                        <span
                            className={`product-detail-food-badge ${isVeg ? "detail-veg" : "detail-nonveg"
                                }`}
                        >
                            <span></span>
                            {foodType}
                        </span>
                    </div>

                    <div className="product-thumbnail-list">
                        {galleryImages.map((image, index) => (
                            <button
                                type="button"
                                key={image}
                                className={`product-thumbnail ${selectedImage === image
                                        ? "active"
                                        : ""
                                    }`}
                                onClick={() =>
                                    setSelectedImage(image)
                                }
                            >
                                <img
                                    src={image}
                                    alt={`${name} ${index + 1}`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* RIGHT: PRODUCT INFORMATION */}
                <div className="product-detail-info">

                    <span className="product-detail-category">
                        {category?.name || "Food"}
                    </span>

                    <h1>{name}</h1>

                    {/* Rating */}
                    <div className="product-detail-rating">
                        <i className="bi bi-star-fill"></i>
                        <strong>{Number(rating).toFixed(1)}</strong>
                        <span>({numReviews} Reviews)</span>
                    </div>

                    {/* Price */}
                    <div className="product-detail-price">
                        <strong>₹{formatPrice(basePrice)}</strong>

                        {hasDiscount && (
                            <>
                                <del>₹{formatPrice(originalBasePrice)}</del>
                                <span>{discountPercent}% OFF</span>
                            </>
                        )}
                    </div>

                    <p className="product-detail-description">
                        {description}
                    </p>

                    {/* Product Information */}
                    <div className="product-detail-meta">

                        <div>
                            <i className="bi bi-clock"></i>
                            <span>
                                Preparation Time
                                <strong>{preparationTime} minutes</strong>
                            </span>
                        </div>

                        <div>
                            <i className="bi bi-tag"></i>
                            <span>
                                Food Type
                                <strong>{foodType}</strong>
                            </span>
                        </div>

                        <div>
                            <i className="bi bi-check-circle"></i>
                            <span>
                                Availability
                                <strong>
                                    {!isAvailable
                                        ? "Currently Unavailable"
                                        : productStock === 0
                                            ? "Product Not Available"
                                            : maxAddableQuantity === 0
                                                ? "Stock limit reached in your cart"
                                                : "Available"}
                                </strong>
                            </span>
                        </div>
                    </div>

                    {/* Ingredients */}
                    {ingredients.length > 0 && (
                        <div className="product-detail-ingredients">
                            <h3>Ingredients</h3>

                            <div className="ingredient-list">
                                {ingredients.map((ingredient, index) => (
                                    <span key={index}>
                                        {ingredient}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}


                    {/* ================= PRODUCT VARIANTS ================= */}

                    {availableVariants.length > 0 && (
                        <div className="customer-product-options">

                            <div className="customer-option-heading">
                                <h3>Select Size</h3>
                                <span>Choose your preferred size</span>
                            </div>

                            <div className="customer-variant-list">

                                {availableVariants.map((variant) => (
                                    <button
                                        type="button"
                                        key={variant._id}
                                        className={`customer-variant-card ${selectedVariant === variant._id
                                                ? "selected"
                                                : ""
                                            }`}
                                        onClick={() =>
                                            setSelectedVariant(variant._id)
                                        }
                                    >
                                        <span className="variant-radio">
                                            {selectedVariant === variant._id && (
                                                <i className="bi bi-check-lg"></i>
                                            )}
                                        </span>

                                        <span className="variant-name">
                                            {variant.name}
                                        </span>

                                        {renderVariantPrice(variant.price)}
                                    </button>
                                ))}

                            </div>
                        </div>
                    )}


                    {/* ================= PRODUCT ADD-ONS ================= */}

                    {availableAddOns.length > 0 && (
                        <div className="customer-product-options">

                            <div className="customer-option-heading">
                                <h3>Add Extra Items</h3>
                                <span>Customize your food with extras</span>
                            </div>

                            <div className="customer-addon-list">

                                {availableAddOns.map((addOn) => {
                                    const isSelected =
                                        selectedAddOns.includes(addOn._id);

                                    return (
                                        <label
                                            className={`customer-addon-item ${isSelected ? "selected" : ""
                                                }`}
                                            key={addOn._id}
                                        >
                                            <div className="customer-addon-left">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        handleAddOnChange(addOn._id)
                                                    }
                                                />

                                                <span>{addOn.name}</span>
                                            </div>

                                            <strong>+ ₹{formatPrice(addOn.price)}</strong>
                                        </label>
                                    );
                                })}

                            </div>
                        </div>
                    )}


                    {/* Quantity */}
                    <div className="product-detail-order">

                        <div className="product-quantity-box">
                            <button
                                type="button"
                                onClick={() =>
                                    handleQuantityChange("decrease")
                                }
                                disabled={quantity <= 1}
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                onClick={() =>
                                    handleQuantityChange("increase")
                                }
                                disabled={quantity >= maxAddableQuantity}
                                aria-label="Increase quantity"
                            >
                                +
                            </button>
                        </div>

                        <div className="product-detail-total">
                            <small>Total Price</small>
                            <strong>
                                ₹{formatPrice(grandTotal)}
                            </strong>
                        </div>
                    </div>

                    {/* Add to Cart */}
                    <button
                        type="button"
                        className="product-detail-cart-btn"
                        onClick={handleAddToCart}
                        disabled={
                            !canAddProduct ||
                            quantity > maxAddableQuantity ||
                            !productDetails._id ||
                            isAddingToCart
                        }
                    >
                        <i className={`bi ${isAddingToCart ? "bi-hourglass-split" : "bi-cart-plus"}`}></i>
                        {!isAvailable
                            ? "Currently Unavailable"
                            : productStock === 0
                                ? "Product Not Available"
                                : maxAddableQuantity === 0
                                    ? "Stock Limit Reached"
                            : isAddingToCart
                                ? "Adding to Cart..."
                                : "Add to Cart"}
                    </button>

                    <div className="product-detail-note">
                        <i className="bi bi-heart-fill"></i>
                        Freshly prepared with love and care.
                    </div>

                </div>
            </section>

            {/* PRODUCT DESCRIPTION */}
            <section className="product-detail-extra">
                <div className="product-section-heading">
                    <div>
                        <span>ABOUT THIS FOOD</span>
                        <h2>Product Details</h2>
                    </div>
                </div>

                <p>{description}</p>

                {ingredients.length > 0 && (
                    <div className="product-extra-ingredients">
                        <h3>What's Inside?</h3>
                        <p>{ingredients.join(" • ")}</p>
                    </div>
                )}
            </section>

            {/* RELATED PRODUCTS */}
            <section className="related-products-section">

                <div className="product-section-heading">
                    <div>
                        <span>YOU MAY ALSO LIKE</span>
                        <h2>Related Products</h2>
                        <p>
                            Explore more delicious food from our menu.
                        </p>
                    </div>

                    <Link
                        href="/dashboard"
                        className="related-view-all"
                    >
                        View All <i className="bi bi-arrow-right"></i>
                    </Link>
                </div>

                {relatedProducts.length > 0 ? (
                    <div className="related-products-grid">
                        {relatedProducts.map((product) => (
                            <FoodCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="related-empty">
                        No related products available right now.
                    </p>
                )}

            </section>

        </main>
    );
}
