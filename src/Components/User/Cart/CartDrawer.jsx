"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { deleteCart, getCart, updateCart } from "@/redux/action/cartAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import OrderSummary from "./OrderSummary";
import "./CartDrawer.css";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function CartDrawer({ isOpen, onClose }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const closeButtonRef = useRef(null);
    const { showError, showSuccess } = useFeedback();
    const { cart, totalItems, isLoading, isError, errorMessage } =
        useSelector((state) => state.cartstore);

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const previouslyFocused = document.activeElement;
        document.body.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        if (!isOpen) return;

        dispatch(getCart()).unwrap().catch((error) => {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not load your cart."
            );
        });
    }, [dispatch, isOpen, showError]);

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

    const handleCheckout = () => {
        onClose();
        router.push("/user/checkout");
    };

    const items = cart?.items || [];
    const hasLoadError = isError && !cart;

    return (
        <div
            className={`cart-drawer-layer${isOpen ? " is-open" : ""}`}
            aria-hidden={!isOpen}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <aside
                className="cart-drawer"
                id="cart-drawer"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-drawer-title"
                inert={!isOpen}
            >
                <header className="cart-drawer-header">
                    <div>
                        <h2 id="cart-drawer-title">Shopping Cart</h2>
                        <span>
                            {totalItems} {totalItems === 1 ? "item" : "items"}
                        </span>
                    </div>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="cart-drawer-close"
                        onClick={onClose}
                        aria-label="Close shopping cart"
                    >
                        <i className="bi bi-x-lg" />
                    </button>
                </header>

                <div className="cart-drawer-content">
                    {isLoading && !cart ? (
                        <div className="cart-drawer-state">
                            <span className="cart-drawer-spinner" />
                            <p>Loading your cart...</p>
                        </div>
                    ) : hasLoadError ? (
                        <div className="cart-drawer-state">
                            <i className="bi bi-exclamation-circle" />
                            <h3>Cart unavailable</h3>
                            <p>{errorMessage || "Please try again."}</p>
                            <button
                                type="button"
                                className="cart-drawer-secondary-button"
                                onClick={() =>
                                    dispatch(getCart()).unwrap().catch((error) =>
                                        showError(
                                            typeof error === "string"
                                                ? error
                                                : error?.message || "Could not load your cart."
                                        )
                                    )
                                }
                            >
                                Try again
                            </button>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="cart-drawer-state cart-drawer-empty">
                            <span className="cart-drawer-empty-icon">
                                <i className="bi bi-basket2" />
                            </span>
                            <h3>Your cart is empty</h3>
                            <p>Find something delicious to add to your order.</p>
                            <button
                                type="button"
                                className="cart-drawer-primary-button"
                                onClick={onClose}
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="cart-drawer-items">
                            {items.map((item) => {
                                const product =
                                    item.product && typeof item.product === "object"
                                        ? item.product
                                        : null;
                                const productPath =
                                    product?.slug || product?._id || item.product;
                                const itemProductId = product?._id || item.product;
                                const stockQuantity = Math.max(
                                    0,
                                    Number(
                                        product?.stockQuantity ?? item.stockQuantity
                                    ) || 0
                                );
                                const quantityInOtherItems = items.reduce(
                                    (total, otherItem) => {
                                        const otherProductId =
                                            otherItem.product &&
                                            typeof otherItem.product === "object"
                                                ? otherItem.product._id
                                                : otherItem.product;
                                        return otherItem._id !== item._id &&
                                            String(otherProductId) ===
                                                String(itemProductId)
                                            ? total + Number(otherItem.quantity || 0)
                                            : total;
                                    },
                                    0
                                );
                                const maxQuantity = Math.max(
                                    0,
                                    stockQuantity - quantityInOtherItems
                                );
                                const unitPrice =
                                    (item.selectedVariant?.name
                                        ? Number(item.selectedVariant.price || 0)
                                        : Number(item.basePrice || 0)) +
                                    (item.selectedAddOns || []).reduce(
                                        (sum, addOn) =>
                                            sum + Number(addOn.price || 0),
                                        0
                                    );

                                return (
                                    <article className="cart-drawer-item" key={item._id}>
                                        <Link
                                            href={
                                                productPath
                                                    ? `/user/productDetail/${productPath}`
                                                    : "/user/menu"
                                            }
                                            className="cart-drawer-item-image"
                                            onClick={onClose}
                                        >
                                            <img
                                                src={
                                                    item.image ||
                                                    product?.image ||
                                                    "/placeholder-food.png"
                                                }
                                                alt={
                                                    item.productName ||
                                                    product?.name ||
                                                    "Food"
                                                }
                                            />
                                        </Link>

                                        <div className="cart-drawer-item-info">
                                            <div className="cart-drawer-item-heading">
                                                <div>
                                                    <h3>
                                                        {item.productName ||
                                                            product?.name ||
                                                            "Food item"}
                                                    </h3>
                                                    {item.selectedVariant?.name && (
                                                        <span className="cart-drawer-variant">
                                                            Size: {item.selectedVariant.name}
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    className="cart-drawer-remove"
                                                    onClick={() => handleRemove(item._id)}
                                                    disabled={isLoading}
                                                    aria-label={`Remove ${item.productName} from cart`}
                                                    title="Remove item"
                                                >
                                                    <i className="bi bi-trash3" />
                                                </button>
                                            </div>

                                            {item.selectedAddOns?.length > 0 && (
                                                <p className="cart-drawer-extras">
                                                    {item.selectedAddOns
                                                        .map((addOn) => addOn.name)
                                                        .join(", ")}
                                                </p>
                                            )}

                                            <div className="cart-drawer-item-footer">
                                                <div className="cart-drawer-quantity">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleQuantityChange(
                                                                item._id,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                        disabled={
                                                            isLoading || item.quantity <= 1
                                                        }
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
                                                <div className="cart-drawer-item-prices">
                                                    <span>₹{formatPrice(unitPrice)} each</span>
                                                    <strong>
                                                        ₹{formatPrice(item.totalPrice)}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>

                {items.length > 0 && (
                    <footer className="cart-drawer-footer">
                        <OrderSummary
                            onViewCart={onClose}
                            onCheckout={handleCheckout}
                        />
                    </footer>
                )}
            </aside>
        </div>
    );
}
