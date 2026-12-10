import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import Order from "@/lib/model/order";
import { CheckoutError, confirmRazorpayOrder } from "@/lib/orderCheckout";

export const getRazorpayClient = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        throw new CheckoutError(
            "Razorpay Test Mode credentials are not configured on the server.",
            503
        );
    }
    if (!keyId.startsWith("rzp_test_")) {
        throw new CheckoutError(
            "Only Razorpay Test Mode credentials are accepted.",
            503
        );
    }

    return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

export const isValidRazorpaySignature = (
    razorpayOrderId,
    razorpayPaymentId,
    receivedSignature
) => {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (
        !secret ||
        typeof razorpayOrderId !== "string" ||
        typeof razorpayPaymentId !== "string" ||
        typeof receivedSignature !== "string" ||
        !/^[a-f\d]{64}$/i.test(receivedSignature)
    ) {
        return false;
    }

    const expectedSignature = createHmac("sha256", secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest();
    const actualSignature = Buffer.from(receivedSignature, "hex");
    return (
        expectedSignature.length === actualSignature.length &&
        timingSafeEqual(expectedSignature, actualSignature)
    );
};

export const reconcileRazorpayOrder = async (
    order,
    verificationMethod = "razorpay_api"
) => {
    if (!order.razorpayOrderId) {
        return { status: "retryable", canRetry: true };
    }

    const client = getRazorpayClient();
    const [providerOrder, providerPayments] = await Promise.all([
        client.orders.fetch(order.razorpayOrderId),
        client.orders.fetchPayments(order.razorpayOrderId),
    ]);
    const expectedAmount = Number(order.totalAmountPaise);

    if (
        providerOrder.id !== order.razorpayOrderId ||
        providerOrder.receipt !== String(order._id) ||
        providerOrder.notes?.internal_order_id !== String(order._id) ||
        providerOrder.notes?.customer_id !== String(order.user) ||
        Number(providerOrder.amount) !== expectedAmount ||
        String(providerOrder.currency).toUpperCase() !== "INR"
    ) {
        return {
            status: "review",
            canRetry: false,
            message: "Payment details do not match the saved order.",
        };
    }

    const payments = Array.isArray(providerPayments?.items)
        ? providerPayments.items
        : [];
    if (
        Number.isFinite(Number(providerPayments?.count)) &&
        Number(providerPayments.count) > payments.length
    ) {
        return {
            status: "review",
            canRetry: false,
            message:
                "Payment attempts need support review before this order can be confirmed.",
        };
    }
    const capturedPayments = payments.filter(
        (payment) => payment.status === "captured"
    );
    const matchingCaptured = capturedPayments.filter(
        (payment) =>
            payment.order_id === order.razorpayOrderId &&
            Number(payment.amount) === expectedAmount &&
            String(payment.currency).toUpperCase() === "INR"
    );

    if (capturedPayments.length > 1 || matchingCaptured.length > 1) {
        await Order.updateOne(
            { _id: order._id, paymentStatus: "pending" },
            {
                $set: {
                    razorpayPaymentStatus: "captured",
                    razorpayPaymentCheckedAt: new Date(),
                },
            }
        );
        return {
            status: "review",
            canRetry: false,
            message: "Multiple captured payments require support review.",
        };
    }

    if (matchingCaptured.length === 1) {
        if (
            payments.some(
                (payment) =>
                    payment.status === "authorized" ||
                    payment.status === "created"
            )
        ) {
            return {
                status: "review",
                canRetry: false,
                message:
                    "Another payment attempt is still active. Contact support before retrying.",
            };
        }
        if (Number(providerOrder.amount_paid) !== expectedAmount) {
            return {
                status: "review",
                canRetry: false,
                message: "Captured amount does not match the saved order.",
            };
        }
        const confirmedOrder = await confirmRazorpayOrder(
            order,
            matchingCaptured[0],
            verificationMethod
        );
        return {
            status: "paid",
            canRetry: false,
            order: confirmedOrder,
        };
    }

    if (capturedPayments.length > 0) {
        await Order.updateOne(
            { _id: order._id, paymentStatus: "pending" },
            {
                $set: {
                    razorpayPaymentStatus: "captured",
                    razorpayPaymentCheckedAt: new Date(),
                },
            }
        );
        return {
            status: "review",
            canRetry: false,
            message: "The captured payment does not match the saved order.",
        };
    }

    if (
        payments.some(
            (payment) =>
                payment.status === "authorized" ||
                !["failed", "created"].includes(payment.status)
        ) ||
        providerOrder.status === "paid"
    ) {
        const latestPayment = payments.reduce(
            (latest, payment) =>
                !latest ||
                Number(payment.created_at || 0) >
                    Number(latest.created_at || 0)
                    ? payment
                    : latest,
            null
        );
        await Order.updateOne(
            { _id: order._id, paymentStatus: "pending" },
            {
                $set: {
                    razorpayPaymentStatus:
                        latestPayment?.status || providerOrder.status || "pending",
                    razorpayPaymentCheckedAt: new Date(),
                },
            }
        );
        return {
            status: "processing",
            canRetry: false,
            message: "Payment status is still being confirmed. Please wait.",
        };
    }

    const latestPayment = payments.reduce(
        (latest, payment) =>
            !latest ||
            Number(payment.created_at || 0) >
                Number(latest.created_at || 0)
                ? payment
                : latest,
        null
    );
    await Order.updateOne(
        { _id: order._id, paymentStatus: "pending" },
        {
            $set: {
                razorpayPaymentStatus:
                    latestPayment?.status || providerOrder.status || "created",
                razorpayPaymentCheckedAt: new Date(),
            },
        }
    );

    return {
        status: "retryable",
        canRetry: true,
        message: "No captured payment was found. You can safely retry.",
    };
};

export const fetchAndVerifyRazorpayPayment = async (
    order,
    razorpayPaymentId
) => {
    if (!order.razorpayOrderId) {
        throw new CheckoutError("No Razorpay order is linked to this checkout.", 409);
    }

    const client = getRazorpayClient();
    const [providerOrder, payment, providerPayments] = await Promise.all([
        client.orders.fetch(order.razorpayOrderId),
        client.payments.fetch(razorpayPaymentId),
        client.orders.fetchPayments(order.razorpayOrderId),
    ]);
    const expectedAmount = Number(order.totalAmountPaise);
    const payments = Array.isArray(providerPayments?.items)
        ? providerPayments.items
        : [];
    const paymentListIncomplete =
        Number.isFinite(Number(providerPayments?.count)) &&
        Number(providerPayments.count) > payments.length;
    const capturedPayments = payments.filter(
        (item) => item.status === "captured"
    );
    if (
        providerOrder.id !== order.razorpayOrderId ||
        providerOrder.receipt !== String(order._id) ||
        providerOrder.notes?.internal_order_id !== String(order._id) ||
        providerOrder.notes?.customer_id !== String(order.user) ||
        Number(providerOrder.amount) !== expectedAmount ||
        Number(providerOrder.amount_paid) !== expectedAmount ||
        Number(payment.amount) !== expectedAmount ||
        String(providerOrder.currency).toUpperCase() !== "INR" ||
        String(payment.currency).toUpperCase() !== "INR" ||
        payment.id !== razorpayPaymentId ||
        payment.order_id !== order.razorpayOrderId ||
        paymentListIncomplete ||
        capturedPayments.length !== 1 ||
        capturedPayments[0]?.id !== razorpayPaymentId ||
        payments.some(
            (item) =>
                item.status === "authorized" || item.status === "created"
        )
    ) {
        throw new CheckoutError(
            "Payment amount, currency, or Razorpay order does not match.",
            409
        );
    }

    if (payment.status !== "captured") {
        await Order.updateOne(
            { _id: order._id, paymentStatus: "pending" },
            {
                $set: {
                    razorpayPaymentStatus: payment.status,
                    razorpayPaymentCheckedAt: new Date(),
                },
            }
        );
        throw new CheckoutError(
            payment.status === "authorized"
                ? "Payment is authorized and still being processed. Please wait."
                : "Payment was not captured. Your cart is unchanged; you can retry.",
            409
        );
    }

    return payment;
};
