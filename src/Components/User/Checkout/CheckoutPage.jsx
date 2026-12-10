"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { getCart } from "@/redux/action/cartAction";
import { clearCart } from "@/redux/slice/cartSlice";
import {
    createCodOrder,
    createRazorpayOrder,
    reconcileRazorpayPayment,
    verifyRazorpayPayment,
} from "@/redux/action/orderAction";
import {
    addUserAddress,
    getUserProfile,
} from "@/redux/action/userProfileAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import DeliveryAreaChecker from "@/Components/User/Delivery/DeliveryAreaChecker";
import { calculateDeliveryPricing } from "@/lib/deliveryPricing";
import CheckoutItems from "./CheckoutItems";
import DeliveryAddress from "./DeliveryAddress";
import OrderSummary from "./OrderSummary";
import PaymentMethod from "./PaymentMethod";
import "./CheckoutPage.css";

export default function CheckoutPage() {
    const dispatch = useDispatch();
    const router = useRouter();
    const { showError, showSuccess } = useFeedback();
    const cartState = useSelector((state) => state.cartstore);
    const profileState = useSelector((state) => state.userProfilestore);
    const deliveryAreaState = useSelector(
        (state) => state.deliveryAreastore
    );
    const profileRequestStarted = useRef(false);
    const checkoutRequestIdRef = useRef("");
    const paymentInProgressRef = useRef(false);
    const callbackHandledRef = useRef(false);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [manualPincode, setManualPincode] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");
    const [isSavingAddress, setIsSavingAddress] = useState(false);
    const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
    const [razorpaySdkReady, setRazorpaySdkReady] = useState(false);
    const [razorpaySdkError, setRazorpaySdkError] = useState("");

    useEffect(() => {
        if (!cartState.hasFetched && !cartState.isLoading) {
            dispatch(getCart());
        }
    }, [cartState.hasFetched, cartState.isLoading, dispatch]);

    useEffect(() => {
        if (
            !Array.isArray(profileState.profile?.addresses) &&
            !profileState.isFetching &&
            !profileRequestStarted.current
        ) {
            profileRequestStarted.current = true;
            dispatch(getUserProfile());
        }
    }, [dispatch, profileState.isFetching, profileState.profile]);

    const addresses = useMemo(
        () =>
            Array.isArray(profileState.profile?.addresses)
                ? profileState.profile.addresses
                : [],
        [profileState.profile?.addresses]
    );
    const items = cartState.cart?.items || [];
    const totalItems = Number(
        cartState.cart?.totalItems ?? cartState.totalItems
    ) || 0;
    const subtotal = Math.max(
        0,
        Number(cartState.cart?.subtotal ?? cartState.subtotal) || 0
    );
    const discount = useMemo(
        () =>
            items.reduce((totalDiscount, item) => {
                const product =
                    item.product &&
                    typeof item.product === "object" &&
                    item.product._id
                        ? item.product
                        : null;
                if (!product) return totalDiscount;

                const originalPricePaise = Math.round(
                    (Number(product.price) || 0) * 100
                );
                const productDiscountPricePaise = Math.round(
                    (Number(product.discountPrice) || 0) * 100
                );
                if (
                    productDiscountPricePaise <= 0 ||
                    productDiscountPricePaise >= originalPricePaise
                ) {
                    return totalDiscount;
                }

                const discountedUnitPricePaise = Math.round(
                    (Number(
                        item.selectedVariant?.name
                            ? item.selectedVariant.price
                            : item.basePrice
                    ) || 0) * 100
                );
                const variantOriginalPrice = Number(
                    item.selectedVariant?.originalPrice
                );
                const originalUnitPricePaise = item.selectedVariant?.name
                    ? Math.round(
                        (variantOriginalPrice > 0
                            ? variantOriginalPrice
                            : (Number(item.selectedVariant.price) || 0) *
                                (originalPricePaise /
                                    productDiscountPricePaise)) *
                            100
                    )
                    : originalPricePaise;

                return (
                    totalDiscount +
                    Math.max(
                        0,
                        originalUnitPricePaise -
                            discountedUnitPricePaise
                    ) *
                        Math.max(1, Number(item.quantity) || 1)
                );
            }, 0) / 100,
        [items]
    );
    const selectedAddress = addresses.find(
        (address) => String(address._id) === String(selectedAddressId)
    );
    const selectedAddressPincode = String(
        selectedAddress?.pincode || ""
    ).trim();
    const deliveryPincode = selectedAddressPincode || manualPincode.trim();
    const deliveryCheck =
        deliveryAreaState.checkedPincode === deliveryPincode
            ? deliveryAreaState.checkResult
            : null;
    const deliveryPricing = useMemo(
        () => calculateDeliveryPricing(deliveryCheck, subtotal),
        [deliveryCheck, subtotal]
    );
    const hasUnavailableItems = items.some((item) => {
        const product =
            item.product && typeof item.product === "object" && item.product._id
                ? item.product
                : null;

        if (!product) return true;

        const stockQuantity = Math.max(0, Number(product.stockQuantity) || 0);
        return (
            product.isAvailable !== true ||
            product.status !== "active" ||
            Number(item.quantity) > stockQuantity
        );
    });

    useEffect(() => {
        if (selectedAddressId) {
            if (
                addresses.some(
                    (address) =>
                        String(address._id) === String(selectedAddressId)
                )
            ) {
                return;
            }
            setSelectedAddressId("");
        }

        const defaultAddress = addresses.find((address) => address.isDefault);
        const firstAddress = defaultAddress || addresses[0];
        if (firstAddress) setSelectedAddressId(String(firstAddress._id));
    }, [addresses, selectedAddressId]);

    const handleRetryCart = () => {
        dispatch(getCart());
    };

    const handleRetryProfile = () => {
        profileRequestStarted.current = true;
        dispatch(getUserProfile());
    };

    const getCheckoutRequestId = () => {
        if (checkoutRequestIdRef.current) return checkoutRequestIdRef.current;

        let requestId = "";
        try {
            requestId =
                window.sessionStorage.getItem("FOODIGO_CHECKOUT_REQUEST_ID") ||
                "";
        } catch {
            requestId = "";
        }
        if (!requestId) {
            if (!window.crypto?.randomUUID) {
                throw new Error(
                    "Secure checkout is unavailable in this browser. Please update your browser and retry."
                );
            }
            requestId = window.crypto.randomUUID();
            try {
                window.sessionStorage.setItem(
                    "FOODIGO_CHECKOUT_REQUEST_ID",
                    requestId
                );
            } catch {
                // The in-memory key still protects duplicate submissions in this page.
            }
        }
        checkoutRequestIdRef.current = requestId;
        return requestId;
    };

    const completeOrder = (order) => {
        callbackHandledRef.current = true;
        finishPaymentAttempt();
        dispatch(clearCart());
        checkoutRequestIdRef.current = "";
        try {
            window.sessionStorage.removeItem("FOODIGO_CHECKOUT_REQUEST_ID");
        } catch {
            // Cart and order state are already confirmed on the server.
        }
        showSuccess(
            order.paymentMethod === "cod"
                ? "Your COD order has been placed."
                : "Payment verified. Your order is confirmed."
        );
        router.push(
            `/user/orders?confirmed=${encodeURIComponent(order.id)}`
        );
    };

    const finishPaymentAttempt = () => {
        paymentInProgressRef.current = false;
        setIsSubmittingOrder(false);
    };

    const reconcilePaymentAfterPopup = async (orderId, fallbackMessage) => {
        try {
            const result = await dispatch(
                reconcileRazorpayPayment({ orderId })
            ).unwrap();
            if (result.status === "paid" && result.order) {
                completeOrder(result.order);
                return;
            }

            showError(
                result.canRetry
                    ? fallbackMessage ||
                        "Payment was not completed. Your cart is unchanged; you can safely retry."
                    : result.message ||
                        "Payment status is still being confirmed. Do not retry yet."
            );
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message ||
                        "Payment status could not be confirmed. Keep your cart and retry the status check before paying again."
            );
        } finally {
            finishPaymentAttempt();
        }
    };

    const handlePlaceOrder = async () => {
        if (paymentInProgressRef.current) return;
        if (!selectedAddress || !paymentMethod) {
            showError("Select a delivery address and payment method.");
            return;
        }
        if (!deliveryPricing.isAvailable || !deliveryPricing.minimumOrderMet) {
            showError("Confirm delivery availability and minimum order first.");
            return;
        }
        if (hasUnavailableItems) {
            showError("Update unavailable or out-of-stock products first.");
            return;
        }

        paymentInProgressRef.current = true;
        callbackHandledRef.current = false;
        setIsSubmittingOrder(true);

        try {
            const checkoutRequestId = getCheckoutRequestId();
            if (paymentMethod === "cod") {
                const result = await dispatch(
                    createCodOrder({
                        addressId: String(selectedAddress._id),
                        checkoutRequestId,
                    })
                ).unwrap();
                completeOrder(result.order);
                return;
            }

            if (!razorpaySdkReady || !window.Razorpay) {
                throw new Error(
                    razorpaySdkError ||
                        "Razorpay Checkout is still loading. Please try again."
                );
            }

            const paymentOrder = await dispatch(
                createRazorpayOrder({
                    addressId: String(selectedAddress._id),
                    checkoutRequestId,
                })
            ).unwrap();

            if (paymentOrder.alreadyPaid && paymentOrder.order) {
                completeOrder(paymentOrder.order);
                return;
            }

            const options = {
                key: paymentOrder.keyId,
                amount: paymentOrder.amountPaise,
                currency: paymentOrder.currency,
                name: "FoodiGo",
                description: "Food order payment",
                order_id: paymentOrder.razorpayOrderId,
                prefill: {
                    name: selectedAddress.fullName || "",
                    email: profileState.profile?.email || "",
                    contact: selectedAddress.phoneNumber || "",
                },
                notes: {
                    internal_order_id: paymentOrder.orderId,
                },
                theme: { color: "#104c3b" },
                handler: async (response) => {
                    callbackHandledRef.current = true;
                    try {
                        const verification = await dispatch(
                            verifyRazorpayPayment({
                                orderId: paymentOrder.orderId,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            })
                        ).unwrap();
                        completeOrder(verification.order);
                    } catch (error) {
                        try {
                            const reconciliation = await dispatch(
                                reconcileRazorpayPayment({
                                    orderId: paymentOrder.orderId,
                                })
                            ).unwrap();
                            if (
                                reconciliation.status === "paid" &&
                                reconciliation.order
                            ) {
                                completeOrder(reconciliation.order);
                            } else {
                                showError(
                                    reconciliation.message ||
                                        (typeof error === "string"
                                            ? error
                                            : error?.message) ||
                                        "Payment could not be verified. Your cart remains available."
                                );
                            }
                        } catch (reconcileError) {
                            showError(
                                typeof reconcileError === "string"
                                    ? reconcileError
                                    : reconcileError?.message ||
                                        "Payment verification is unavailable. Your cart remains available; check payment status before retrying."
                            );
                        }
                    } finally {
                        finishPaymentAttempt();
                    }
                },
                modal: {
                    ondismiss: () => {
                        if (callbackHandledRef.current) return;
                        callbackHandledRef.current = true;
                        void reconcilePaymentAfterPopup(
                            paymentOrder.orderId,
                            "Payment was cancelled. Your cart is unchanged; you can retry."
                        );
                    },
                },
            };

            const razorpay = new window.Razorpay(options);
            razorpay.on("payment.failed", async (event) => {
                if (callbackHandledRef.current) return;
                const failureMessage =
                    event?.error?.description ||
                    "Payment failed. Your cart has not been cleared.";
                try {
                    const reconciliation = await dispatch(
                        reconcileRazorpayPayment({
                            orderId: paymentOrder.orderId,
                        })
                    ).unwrap();
                    if (
                        reconciliation.status === "paid" &&
                        reconciliation.order
                    ) {
                        completeOrder(reconciliation.order);
                    } else {
                        showError(
                            reconciliation.message ||
                                `${failureMessage} You can retry if Razorpay confirms no payment was captured.`
                        );
                    }
                } catch (error) {
                    showError(
                        typeof error === "string"
                            ? error
                            : error?.message ||
                                "Payment status is uncertain. Do not retry until it has been checked."
                    );
                }
            });
            razorpay.open();
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not continue checkout."
            );
            finishPaymentAttempt();
        }
    };

    const handleAddAddress = async (address) => {
        if (!profileState.profile?.id) {
            showError("Sign in to save a delivery address.");
            return false;
        }

        setIsSavingAddress(true);
        try {
            const result = await dispatch(
                addUserAddress({ id: profileState.profile.id, address })
            ).unwrap();
            setSelectedAddressId(String(result.address._id));
            showSuccess(result.message || "Delivery address saved.");
            return true;
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error?.message || "Could not save your delivery address."
            );
            return false;
        } finally {
            setIsSavingAddress(false);
        }
    };

    if (!cartState.hasFetched) {
        return (
            <main className="checkout-page">
                <div className="checkout-state" role="status">
                    <span className="checkout-spinner" />
                    <p>Loading your checkout...</p>
                </div>
            </main>
        );
    }

    if (cartState.isError && !cartState.cart) {
        return (
            <main className="checkout-page">
                <div className="checkout-state checkout-state-error" role="alert">
                    <i className="bi bi-exclamation-circle" aria-hidden="true" />
                    <h1>Checkout is unavailable</h1>
                    <p>{cartState.errorMessage || "Could not load your cart."}</p>
                    <button type="button" onClick={handleRetryCart}>
                        Try again
                    </button>
                    <Link href="/login">Sign in</Link>
                </div>
            </main>
        );
    }

    if (items.length === 0) {
        return (
            <main className="checkout-page">
                <div className="checkout-state checkout-state-empty">
                    <span className="checkout-empty-icon">
                        <i className="bi bi-basket2" aria-hidden="true" />
                    </span>
                    <h1>Your cart is empty</h1>
                    <p>Add items to your cart before proceeding to checkout.</p>
                    <Link href="/user/menu">Explore the menu</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="checkout-page">
            {paymentMethod === "razorpay" && (
                <Script
                    id="razorpay-checkout-sdk"
                    src="https://checkout.razorpay.com/v1/checkout.js"
                    strategy="afterInteractive"
                    onReady={() => {
                        setRazorpaySdkReady(true);
                        setRazorpaySdkError("");
                    }}
                    onError={() => {
                        setRazorpaySdkReady(false);
                        setRazorpaySdkError(
                            "Could not load Razorpay Checkout. Check your connection and refresh."
                        );
                    }}
                />
            )}
            <div className="checkout-container">
                <header className="checkout-header">
                    <div>
                        <Link className="checkout-back-link" href="/user/cart">
                            <i className="bi bi-arrow-left" aria-hidden="true" />
                            Back to cart
                        </Link>
                        <p className="checkout-eyebrow">FoodiGo checkout</p>
                        <h1>Complete your order</h1>
                    </div>
                    <span className="checkout-secure-label">
                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                        Cart synced
                    </span>
                </header>

                {hasUnavailableItems && (
                    <div className="checkout-alert" role="alert">
                        One or more cart items are no longer available or exceed
                        current stock. Update your cart before placing an order.
                    </div>
                )}

                <div className="checkout-layout">
                    <div className="checkout-main">
                        <CheckoutItems items={items} />
                        <DeliveryAddress
                            addresses={addresses}
                            selectedAddressId={selectedAddressId}
                            onSelectAddress={setSelectedAddressId}
                            onAddAddress={handleAddAddress}
                            isSaving={isSavingAddress}
                            isLoading={profileState.isFetching}
                            loadError={
                                profileState.status === "failed"
                                    ? profileState.errorMessage
                                    : ""
                            }
                            onRetry={handleRetryProfile}
                            canAddAddress={Boolean(profileState.profile?.id)}
                        />
                        <DeliveryAreaChecker
                            pincode={deliveryPincode}
                            isAddressPincode={Boolean(selectedAddress)}
                            onPincodeChange={setManualPincode}
                            pricing={deliveryPricing}
                        />
                        <PaymentMethod
                            value={paymentMethod}
                            onChange={setPaymentMethod}
                            isRazorpayReady={razorpaySdkReady}
                            razorpayError={razorpaySdkError}
                        />
                    </div>

                    <OrderSummary
                        totalItems={totalItems}
                        subtotal={subtotal}
                        discount={discount}
                        deliveryPricing={deliveryPricing}
                        hasUnavailableItems={hasUnavailableItems}
                        canPlaceOrder={Boolean(
                            items.length &&
                                selectedAddress &&
                                paymentMethod &&
                                !hasUnavailableItems &&
                                deliveryPricing.isAvailable &&
                                deliveryPricing.minimumOrderMet &&
                                (paymentMethod !== "razorpay" ||
                                    razorpaySdkReady)
                        )}
                        paymentMethod={paymentMethod}
                        isSubmitting={isSubmittingOrder}
                        onPlaceOrder={handlePlaceOrder}
                    />
                </div>
            </div>
        </main>
    );
}
