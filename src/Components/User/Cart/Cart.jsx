"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { deleteCart, getCart, updateCart } from "@/redux/action/cartAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Cart.css";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function Cart() {
    const dispatch = useDispatch();
    const { showError, showSuccess } = useFeedback();
    const { cart, totalItems, subtotal, isLoading, isError, errorMessage } =
        useSelector((state) => state.cartstore);
    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        dispatch(getCart()).finally(() => setHasLoaded(true));
    }, [dispatch]);

    const handleQuantityChange = async (itemId, quantity) => {
        try {
            await dispatch(updateCart({ itemId, quantity })).unwrap();
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not update cart quantity."
            );
        }
    };

    const handleRemove = async (itemId) => {
        try {
            const result = await dispatch(deleteCart(itemId)).unwrap();
            showSuccess(result.message || "Item removed from cart.");
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not remove this item."
            );
        }
    };

    const items = cart?.items || [];
    if (!hasLoaded) {
        return (
            <section className="user-cart-page" aria-label="Loading cart">
                <div className="user-cart-loading">
                    <span className="user-cart-spinner" />
                    <p>Loading your cart...</p>
                </div>
            </section>
        );
    }

    if (isError && !cart) {
        return (
            <section className="user-cart-page">
                <div className="user-cart-message">
                    <i className="bi bi-exclamation-circle" />
                    <h2>Could not load your cart</h2>
                    <p>{errorMessage || "Please try again."}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setHasLoaded(false);
                            dispatch(getCart()).finally(() => setHasLoaded(true));
                        }}
                    >
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    if (items.length === 0) {
        return (
            <section className="user-cart-page">
                <div className="user-cart-heading">
                    <div>
                        <span>Your order</span>
                        <h1>Shopping Cart</h1>
                    </div>
                    <Link href="/user/menu">Continue shopping</Link>
                </div>
                <div className="user-cart-empty">
                    <span className="user-cart-empty-icon">
                        <i className="bi bi-basket2" />
                    </span>
                    <h2>Your cart is empty</h2>
                    <p>Looks like you have not added anything delicious yet.</p>
                    <Link href="/user/menu">Explore the menu</Link>
                </div>
            </section>
        );
    }

    return (
        <section className="user-cart-page">
            <div className="user-cart-heading">
                <div>
                    <span>Your order</span>
                    <h1>Shopping Cart</h1>
                    <p>{totalItems} {totalItems === 1 ? "item" : "items"} in your cart</p>
                </div>
                <Link href="/user/menu">Continue shopping</Link>
            </div>

            <div className="user-cart-layout">
                <div className="user-cart-items">
                    {items.map((item) => {
                        const product = item.product && typeof item.product === "object"
                            ? item.product
                            : null;
                        const productPath =
                            product?.slug || product?._id || item.product;
                        const itemProductId = product?._id || item.product;
                        const stockQuantity = Math.max(
                            0,
                            Number(product?.stockQuantity ?? item.stockQuantity) || 0
                        );
                        const quantityInOtherItems = items.reduce(
                            (total, otherItem) => {
                                const otherProductId =
                                    otherItem.product &&
                                    typeof otherItem.product === "object"
                                        ? otherItem.product._id
                                        : otherItem.product;
                                return otherItem._id !== item._id &&
                                    String(otherProductId) === String(itemProductId)
                                    ? total + Number(otherItem.quantity || 0)
                                    : total;
                            },
                            0
                        );
                        const maxQuantity = Math.max(
                            0,
                            stockQuantity - quantityInOtherItems
                        );
                        const itemUnitPrice =
                            (item.selectedVariant?.name
                                ? Number(item.selectedVariant.price || 0)
                                : Number(item.basePrice || 0)) +
                            (item.selectedAddOns || []).reduce(
                                (sum, addOn) => sum + Number(addOn.price || 0),
                                0
                            );

                        return (
                            <article className="user-cart-item" key={item._id}>
                                <Link
                                    className="user-cart-item-image"
                                    href={productPath
                                        ? `/user/productDetail/${productPath}`
                                        : "/user/menu"}
                                >
                                    <img
                                        src={item.image || product?.image || "/placeholder-food.png"}
                                        alt={item.productName || product?.name || "Food"}
                                    />
                                </Link>

                                <div className="user-cart-item-details">
                                    <div className="user-cart-item-title-row">
                                        <div>
                                            <h2>{item.productName || product?.name || "Food item"}</h2>
                                            {item.selectedVariant?.name && (
                                                <span className="user-cart-item-variant">
                                                    Size: {item.selectedVariant.name}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            className="user-cart-remove"
                                            onClick={() => handleRemove(item._id)}
                                            disabled={isLoading}
                                            aria-label={`Remove ${item.productName} from cart`}
                                            title="Remove item"
                                        >
                                            <i className="bi bi-trash3" />
                                        </button>
                                    </div>

                                    {item.selectedAddOns?.length > 0 && (
                                        <p className="user-cart-addons">
                                            Extras: {item.selectedAddOns
                                                .map((addOn) => addOn.name)
                                                .join(", ")}
                                        </p>
                                    )}

                                    <div className="user-cart-item-bottom">
                                        <div className="user-cart-quantity">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item._id,
                                                        item.quantity - 1
                                                    )
                                                }
                                                disabled={isLoading || item.quantity <= 1}
                                                aria-label="Decrease quantity"
                                            >
                                                −
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item._id,
                                                        item.quantity + 1
                                                    )
                                                }
                                                disabled={
                                                    isLoading ||
                                                    item.quantity >= maxQuantity
                                                }
                                                aria-label="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                        <div className="user-cart-prices">
                                            <span>₹{formatPrice(itemUnitPrice)} each</span>
                                            <strong>₹{formatPrice(item.totalPrice)}</strong>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                <aside className="user-cart-summary">
                    <h2>Order Summary</h2>
                    <div className="user-cart-summary-row">
                        <span>Items ({totalItems})</span>
                        <span>₹{formatPrice(subtotal)}</span>
                    </div>
                    <div className="user-cart-summary-row user-cart-summary-total">
                        <strong>Total</strong>
                        <strong>₹{formatPrice(subtotal)}</strong>
                    </div>
                    <p className="user-cart-summary-note">
                        Delivery charges and taxes are calculated at checkout.
                    </p>
                    <Link href="/user/menu" className="user-cart-checkout-button">
                        Continue shopping
                        <i className="bi bi-arrow-right" />
                    </Link>
                    <div className="user-cart-safe-note">
                        <i className="bi bi-shield-check" />
                        Fresh food, prepared with care
                    </div>
                </aside>
            </div>
        </section>
    );
}