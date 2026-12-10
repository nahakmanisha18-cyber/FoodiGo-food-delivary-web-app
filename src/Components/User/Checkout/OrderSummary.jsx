"use client";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function OrderSummary({
    totalItems = 0,
    subtotal = 0,
    discount = 0,
    deliveryPricing,
    hasUnavailableItems = false,
    canPlaceOrder = false,
    isSubmitting = false,
    paymentMethod = "",
    onPlaceOrder,
}) {
    const normalizedSubtotal = Math.max(0, Number(subtotal) || 0);
    const normalizedDiscount = Math.max(0, Number(discount) || 0);
    const normalizedItemCount = Math.max(0, Number(totalItems) || 0);
    const orderUnavailable =
        "Check delivery, select an address and payment method, and ensure products are available.";

    return (
        <aside
            className="checkout-card checkout-summary-card"
            aria-labelledby="checkout-summary-title"
        >
            <h2 id="checkout-summary-title">Order Summary</h2>
            <div className="checkout-summary-row">
                <span>Total Items</span>
                <strong>{normalizedItemCount}</strong>
            </div>
            <div className="checkout-summary-row">
                <span>Subtotal</span>
                <strong>
                    ₹{formatPrice(normalizedSubtotal + normalizedDiscount)}
                </strong>
            </div>
            {normalizedDiscount > 0 && (
                <div className="checkout-summary-row checkout-summary-discount">
                    <span>Discount (applied)</span>
                    <strong>-₹{formatPrice(normalizedDiscount)}</strong>
                </div>
            )}
            <div className="checkout-summary-row">
                <span>Delivery Charge</span>
                {deliveryPricing?.isAvailable ? (
                    <strong>
                        ₹{formatPrice(deliveryPricing.deliveryCharge)}
                    </strong>
                ) : (
                    <span className="checkout-summary-unavailable">
                        Check delivery area
                    </span>
                )}
            </div>
            <div className="checkout-summary-total">
                <span>Grand Total</span>
                <strong>
                    {deliveryPricing?.isAvailable
                        ? `₹${formatPrice(deliveryPricing.grandTotal)}`
                        : "—"}
                </strong>
            </div>
            <p className="checkout-summary-note">
                {deliveryPricing?.isAvailable
                    ? "Product discounts are reflected in item prices. Taxes are not configured."
                    : "Check delivery availability to calculate your final total. Taxes are not configured."}
            </p>
            {deliveryPricing?.isAvailable &&
                !deliveryPricing.minimumOrderMet && (
                    <p className="checkout-summary-warning" role="alert">
                        Minimum order is ₹
                        {formatPrice(deliveryPricing.minimumOrderAmount)}. Add ₹
                        {formatPrice(deliveryPricing.minimumOrderRemaining)} more.
                    </p>
                )}
            {hasUnavailableItems && (
                <p className="checkout-summary-warning" role="alert">
                    Update unavailable or out-of-stock items before checkout.
                </p>
            )}
            <button
                className="checkout-place-order"
                type="button"
                onClick={onPlaceOrder}
                disabled={
                    normalizedItemCount === 0 ||
                    !canPlaceOrder ||
                    isSubmitting ||
                    !onPlaceOrder
                }
                title={!onPlaceOrder ? orderUnavailable : undefined}
            >
                {isSubmitting
                    ? paymentMethod === "razorpay"
                        ? "Processing payment..."
                        : "Placing order..."
                    : paymentMethod === "razorpay"
                        ? "Pay Now"
                        : paymentMethod === "cod"
                            ? "Place COD Order"
                            : "Select Payment Method"}
            </button>
            <p className="checkout-order-pending">
                Razorpay payments are confirmed by the server before your cart
                is cleared. COD orders remain unpaid until delivery.
            </p>
        </aside>
    );
}
