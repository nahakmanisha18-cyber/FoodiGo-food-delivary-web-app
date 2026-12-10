"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import "./OrderSummary.css";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function OrderSummary({ onViewCart, onCheckout }) {
    const { cart, totalItems, subtotal, isLoading } = useSelector(
        (state) => state.cartstore
    );
    const itemCount = Number(cart?.totalItems ?? totalItems) || 0;
    const cartSubtotal = Math.max(
        0,
        Number(cart?.subtotal ?? subtotal) || 0
    );
    return (
        <section className="order-summary" aria-labelledby="order-summary-title">
            <h3 id="order-summary-title">Order Summary</h3>

            <div className="order-summary-row">
                <span>Total Items</span>
                <strong>{itemCount}</strong>
            </div>
            <div className="order-summary-row">
                <span>Subtotal</span>
                <strong>₹{formatPrice(cartSubtotal)}</strong>
            </div>
            <div className="order-summary-row">
                <span>Delivery Charge</span>
                <span className="order-summary-unavailable">
                    Calculated at checkout
                </span>
            </div>

            <div className="order-summary-total">
                <span>Grand Total</span>
                <span className="order-summary-unavailable">
                    Calculated at checkout
                </span>
            </div>

            <p className="order-summary-note">
                Delivery charges depend on your saved address and are calculated
                during checkout.
            </p>

            <div className="order-summary-actions">
                <Link
                    href="/user/cart"
                    className="order-summary-view-cart"
                    onClick={onViewCart}
                >
                    View Cart
                </Link>
                <button
                    type="button"
                    className="order-summary-checkout"
                    onClick={onCheckout}
                    disabled={itemCount === 0 || isLoading || !onCheckout}
                >
                    Proceed to Checkout
                </button>
            </div>
        </section>
    );
}
