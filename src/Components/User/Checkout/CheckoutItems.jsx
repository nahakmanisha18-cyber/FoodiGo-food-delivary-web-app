"use client";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function CheckoutItems({ items = [] }) {
    return (
        <section className="checkout-card" aria-labelledby="checkout-items-title">
            <div className="checkout-section-heading">
                <div>
                    <p className="checkout-section-eyebrow">Your selection</p>
                    <h2 id="checkout-items-title">Order items</h2>
                </div>
                <span>{items.length} {items.length === 1 ? "item type" : "item types"}</span>
            </div>

            <div className="checkout-item-list">
                {items.map((item) => {
                    const product =
                        item.product &&
                        typeof item.product === "object" &&
                        item.product._id
                            ? item.product
                            : null;
                    const quantity = Math.max(1, Number(item.quantity) || 1);
                    const unitPrice =
                        (item.selectedVariant?.name
                            ? Number(item.selectedVariant.price || 0)
                            : Number(item.basePrice || 0)) +
                        (item.selectedAddOns || []).reduce(
                            (sum, addOn) => sum + Number(addOn.price || 0),
                            0
                        );

                    return (
                        <article className="checkout-item" key={item._id}>
                            <div className="checkout-item-image">
                                <img
                                    src={
                                        item.image ||
                                        product?.image ||
                                        "/placeholder-food.png"
                                    }
                                    alt={item.productName || product?.name || "Food"}
                                />
                            </div>
                            <div className="checkout-item-details">
                                <div className="checkout-item-heading">
                                    <div>
                                        <h3>
                                            {item.productName ||
                                                product?.name ||
                                                "Food item"}
                                        </h3>
                                        {item.selectedVariant?.name && (
                                            <p>
                                                Size: {item.selectedVariant.name}
                                            </p>
                                        )}
                                    </div>
                                    <strong className="checkout-item-total">
                                        ₹{formatPrice(item.totalPrice)}
                                    </strong>
                                </div>

                                {item.selectedAddOns?.length > 0 && (
                                    <p className="checkout-item-extras">
                                        Extras:{" "}
                                        {item.selectedAddOns
                                            .map((addOn) => addOn.name)
                                            .join(", ")}
                                    </p>
                                )}

                                <div className="checkout-item-meta">
                                    <span>Qty: {quantity}</span>
                                    <span>₹{formatPrice(unitPrice)} each</span>
                                    <span>Item total: ₹{formatPrice(item.totalPrice)}</span>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
