"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { getUserOrders } from "@/redux/action/orderAction";
import "./UserOrders.css";

const formatPrice = (amount) => Number(amount || 0).toFixed(2);
const formatDate = (value) =>
    value
        ? new Date(value).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        })
        : "Recently";

export default function UserOrders({ confirmedOrderId = "" }) {
    const dispatch = useDispatch();
    const { orders, ordersStatus, ordersErrorMessage } = useSelector(
        (state) => state.orderstore
    );

    useEffect(() => {
        dispatch(getUserOrders());
    }, [dispatch]);

    if (ordersStatus === "loading" || ordersStatus === "idle") {
        return (
            <section className="user-orders-page">
                <div className="user-orders-state" role="status">
                    <span className="user-orders-spinner" />
                    <p>Loading your orders...</p>
                </div>
            </section>
        );
    }

    if (ordersStatus === "failed") {
        return (
            <section className="user-orders-page">
                <div className="user-orders-state is-error" role="alert">
                    <h2>Could not load your orders</h2>
                    <p>{ordersErrorMessage}</p>
                    <button
                        type="button"
                        onClick={() => dispatch(getUserOrders())}
                    >
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    const confirmedOrder = orders.find(
        (order) => String(order.id) === String(confirmedOrderId)
    );

    return (
        <section className="user-orders-page">
            <header className="user-orders-header">
                <div>
                    <p className="user-orders-eyebrow">FoodiGo</p>
                    <h1>My Orders</h1>
                    <p>Review your recent orders and payment status.</p>
                </div>
                <Link href="/user/menu">Explore menu</Link>
            </header>

            {confirmedOrder && (
                <div className="user-orders-confirmation" role="status">
                    <i className="bi bi-check-circle-fill" aria-hidden="true" />
                    <div>
                        <strong>
                            {confirmedOrder.paymentMethod === "cod"
                                ? "Your COD order has been placed."
                                : "Your payment is verified and your order is confirmed."}
                        </strong>
                        <span>Order #{confirmedOrder.id.slice(-8).toUpperCase()}</span>
                    </div>
                </div>
            )}

            {orders.length === 0 ? (
                <div className="user-orders-empty">
                    <span className="user-orders-empty-icon">
                        <i className="bi bi-receipt" aria-hidden="true" />
                    </span>
                    <h2>No orders yet</h2>
                    <p>Your confirmed orders will appear here.</p>
                    <Link href="/user/menu">Browse the menu</Link>
                </div>
            ) : (
                <div className="user-orders-list">
                    {orders.map((order) => (
                        <article
                            className={`user-order-card${
                                String(order.id) === String(confirmedOrderId)
                                    ? " is-highlighted"
                                    : ""
                            }`}
                            key={order.id}
                        >
                            <header className="user-order-card-header">
                                <div>
                                    <span>
                                        Order #{order.id.slice(-8).toUpperCase()}
                                    </span>
                                    <small>{formatDate(order.createdAt)}</small>
                                </div>
                                <span
                                    className={`user-order-status is-${order.orderStatus}`}
                                >
                                    {order.orderStatus.replaceAll("_", " ")}
                                </span>
                            </header>

                            <div className="user-order-items">
                                {order.items.map((item, index) => (
                                    <div
                                        className="user-order-item"
                                        key={`${order.id}-${index}`}
                                    >
                                        <div className="user-order-item-image">
                                            <img
                                                src={
                                                    item.image ||
                                                    "/placeholder-food.png"
                                                }
                                                alt={item.productName}
                                            />
                                        </div>
                                        <div className="user-order-item-copy">
                                            <strong>{item.productName}</strong>
                                            {item.selectedVariant?.name && (
                                                <span>
                                                    Size:{" "}
                                                    {item.selectedVariant.name}
                                                </span>
                                            )}
                                            {item.selectedAddOns?.length > 0 && (
                                                <span>
                                                    Extras:{" "}
                                                    {item.selectedAddOns
                                                        .map((extra) => extra.name)
                                                        .join(", ")}
                                                </span>
                                            )}
                                            <small>
                                                Qty {item.quantity} · ₹
                                                {formatPrice(item.unitPrice)} each
                                            </small>
                                        </div>
                                        <strong>
                                            ₹{formatPrice(item.totalPrice)}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="user-order-card-footer">
                                <div>
                                    <span>
                                        {order.paymentMethod === "cod"
                                            ? "Cash on Delivery"
                                            : "Razorpay"}
                                        {" · "}
                                        Payment{" "}
                                        {order.paymentMethod === "razorpay" &&
                                        order.paymentStatus !== "paid" &&
                                        order.razorpayPaymentStatus === "failed"
                                            ? "failed (retry available)"
                                            : order.paymentStatus}
                                    </span>
                                    <small>
                                        {order.deliveryAddress?.city},{" "}
                                        {order.deliveryAddress?.pincode}
                                    </small>
                                    <small>
                                        Subtotal ₹{formatPrice(order.subtotal)}
                                        {Number(order.discount) > 0
                                            ? ` · Discount ₹${formatPrice(order.discount)}`
                                            : ""}
                                        {" · "}Delivery ₹
                                        {formatPrice(order.deliveryCharge)}
                                    </small>
                                </div>
                                <strong>₹{formatPrice(order.totalAmount)}</strong>
                            </div>

                            {order.orderStatus === "pending_payment" && (
                                <div className="user-order-pending-payment">
                                    <span>
                                        Payment is not confirmed yet. Your cart
                                        has been kept.
                                    </span>
                                    <Link href="/user/checkout">
                                        Return to checkout
                                    </Link>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
