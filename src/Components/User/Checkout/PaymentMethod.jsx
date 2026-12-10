"use client";

const paymentMethods = [
    {
        value: "cod",
        title: "Cash on Delivery",
        description: "Place your order and pay when it arrives.",
        icon: "bi-cash-coin",
    },
    {
        value: "razorpay",
        title: "Online Payment (Razorpay)",
        description: "Secure Razorpay Test Mode checkout.",
        icon: "bi-credit-card",
    },
];

export default function PaymentMethod({
    value,
    onChange,
    isRazorpayReady = false,
    razorpayError = "",
}) {
    return (
        <section className="checkout-card" aria-labelledby="payment-method-title">
            <div className="checkout-section-heading">
                <div>
                    <p className="checkout-section-eyebrow">How would you like to pay?</p>
                    <h2 id="payment-method-title">Payment method</h2>
                </div>
            </div>

            <div className="checkout-payment-options">
                {paymentMethods.map((method) => (
                    <label
                        className={`checkout-payment-option${
                            value === method.value ? " is-selected" : ""
                        }`}
                        key={method.value}
                    >
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={method.value}
                            checked={value === method.value}
                            onChange={() => onChange(method.value)}
                        />
                        <span className="checkout-radio-indicator" />
                        <span className="checkout-payment-icon">
                            <i className={`bi ${method.icon}`} aria-hidden="true" />
                        </span>
                        <span className="checkout-payment-content">
                            <strong>{method.title}</strong>
                            <span>{method.description}</span>
                        </span>
                    </label>
                ))}
            </div>
            {value === "razorpay" && (
                <p
                    className={`checkout-payment-status${
                        razorpayError ? " is-error" : ""
                    }`}
                    role={razorpayError ? "alert" : "status"}
                >
                    {razorpayError ||
                        (isRazorpayReady
                            ? "Razorpay Test Mode is ready."
                            : "Loading secure Razorpay Checkout...")}
                </p>
            )}
        </section>
    );
}
