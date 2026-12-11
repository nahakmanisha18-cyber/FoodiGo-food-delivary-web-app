import mongoose from "mongoose";
import { createHash } from "node:crypto";
import { verifyToken } from "@/lib/verifyToken";
import Cart from "@/lib/model/cart";
import DeliveryArea from "@/lib/model/deliveryArea";
import Order from "@/lib/model/order";
import Product from "@/lib/model/product";
import ProductOption from "@/lib/model/productOption";
import User from "@/lib/model/user";
import { calculateDeliveryPricing } from "@/lib/deliveryPricing";
import { createNotification } from "@/lib/createNotification";

export class CheckoutError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.name = "CheckoutError";
        this.status = status;
    }
}

export const toPaise = (amount) => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 0) {
        throw new CheckoutError("A product has an invalid price.", 409);
    }

    const paise = Math.round(value * 100);
    if (!Number.isSafeInteger(paise)) {
        throw new CheckoutError("A product price is outside the supported range.", 409);
    }
    return paise;
};

export const getAuthenticatedCheckoutUser = async (request) => {
    const decoded = verifyToken(request);
    const userId = decoded?.id || decoded?._id || decoded?.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        throw new CheckoutError("Authentication required.", 401);
    }

    const user = await User.findById(userId).select(
        "role isActive isBlocked addresses"
    );
    if (
        !user ||
        user.role !== "user" ||
        user.isActive === false ||
        user.isBlocked
    ) {
        throw new CheckoutError("User account is not available.", 403);
    }

    return user;
};

export const validateCheckoutRequestId = (value) => {
    if (
        typeof value !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            value
        )
    ) {
        throw new CheckoutError("Invalid checkout request. Refresh and try again.");
    }
    return value;
};

const getSelectedVariant = (options, selectedVariant) => {
    if (!selectedVariant?.variantId && !selectedVariant?.name) return null;
    if (!options) {
        throw new CheckoutError(
            "A selected product option is no longer available. Update your cart.",
            409
        );
    }

    const matches = selectedVariant.variantId
        ? options.variants.filter(
            (variant) =>
                String(variant._id) === String(selectedVariant.variantId)
        )
        : options.variants.filter(
            (variant) => variant.name === selectedVariant.name
        );
    if (matches.length !== 1 || !matches[0].isAvailable) {
        throw new CheckoutError(
            "A selected size is no longer available. Update your cart.",
            409
        );
    }
    return matches[0];
};

const getSelectedAddOn = (options, selectedAddOn) => {
    if (!options) {
        throw new CheckoutError(
            "A selected extra is no longer available. Update your cart.",
            409
        );
    }

    const matches = selectedAddOn.addOnId
        ? options.addOns.filter(
            (addOn) => String(addOn._id) === String(selectedAddOn.addOnId)
        )
        : options.addOns.filter(
            (addOn) => addOn.name === selectedAddOn.name
        );
    if (matches.length !== 1 || !matches[0].isAvailable) {
        throw new CheckoutError(
            "A selected extra is no longer available. Update your cart.",
            409
        );
    }
    return matches[0];
};

const getDiscountedVariantPricePaise = (product, variant) => {
    const originalPrice = Number(product.price);
    const discountPrice = Number(product.discountPrice);
    if (
        originalPrice > 0 &&
        discountPrice > 0 &&
        discountPrice < originalPrice
    ) {
        return toPaise(
            Number(variant.price) * (discountPrice / originalPrice)
        );
    }
    return toPaise(variant.price);
};

export const buildOrderSnapshot = async (user, addressId) => {
    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        throw new CheckoutError("Select a valid delivery address.");
    }

    const address = user.addresses.id(addressId);
    if (!address) {
        throw new CheckoutError("The selected delivery address was not found.", 404);
    }

    const requiredAddressFields = [
        "fullName",
        "phoneNumber",
        "houseNo",
        "street",
        "area",
        "city",
        "state",
    ];
    if (
        requiredAddressFields.some(
            (field) => !String(address[field] || "").trim()
        )
    ) {
        throw new CheckoutError(
            "Complete the selected delivery address before ordering."
        );
    }

    const pincode = String(address.pincode || "").trim();
    if (!/^\d{6}$/.test(pincode)) {
        throw new CheckoutError(
            "The selected address must have a valid 6-digit PIN code."
        );
    }

    const [cart, deliveryArea] = await Promise.all([
        Cart.findOne({ user: user._id }),
        DeliveryArea.findOne({ pincode, isActive: true }).lean(),
    ]);

    if (!cart || !cart.items.length) {
        throw new CheckoutError("Your cart is empty.", 409);
    }
    if (!deliveryArea) {
        throw new CheckoutError(
            "FoodiGo delivery is not available at the selected address.",
            409
        );
    }

    const productIds = [
        ...new Set(cart.items.map((item) => String(item.product))),
    ];
    const [products, optionsList] = await Promise.all([
        Product.find({ _id: { $in: productIds } }).lean(),
        ProductOption.find({
            product: { $in: productIds },
            status: "active",
        }).lean(),
    ]);
    const productsById = new Map(
        products.map((product) => [String(product._id), product])
    );
    const optionsByProductId = new Map(
        optionsList.map((options) => [String(options.product), options])
    );
    const quantityByProduct = new Map();
    let subtotalPaise = 0;
    let discountPaise = 0;

    const items = cart.items.map((cartItem) => {
        const product = productsById.get(String(cartItem.product));
        if (
            !product ||
            product.status !== "active" ||
            product.isAvailable !== true
        ) {
            throw new CheckoutError(
                "A product in your cart is no longer available.",
                409
            );
        }

        const quantity = Number(cartItem.quantity);
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new CheckoutError("A cart item has an invalid quantity.", 409);
        }

        const productQuantity =
            (quantityByProduct.get(String(product._id)) || 0) + quantity;
        quantityByProduct.set(String(product._id), productQuantity);
        if (productQuantity > Math.max(0, Number(product.stockQuantity) || 0)) {
            throw new CheckoutError(
                `${product.name} does not have enough stock for this order.`,
                409
            );
        }

        const options = optionsByProductId.get(String(product._id));
        const variant = getSelectedVariant(options, cartItem.selectedVariant);
        const originalPricePaise = toPaise(product.price);
        const discountPricePaise = toPaise(product.discountPrice ?? 0);
        const isDiscounted =
            discountPricePaise > 0 &&
            discountPricePaise < originalPricePaise;
        const basePricePaise = isDiscounted
            ? discountPricePaise
            : originalPricePaise;
        const variantPricePaise = variant
            ? getDiscountedVariantPricePaise(product, variant)
            : null;
        const undiscountedItemBasePricePaise = variant
            ? toPaise(variant.price)
            : originalPricePaise;
        const discountedItemBasePricePaise =
            variantPricePaise ?? basePricePaise;
        discountPaise +=
            Math.max(
                0,
                undiscountedItemBasePricePaise -
                    discountedItemBasePricePaise
            ) * quantity;
        const selectedAddOnIds = new Set();
        const selectedAddOns = (cartItem.selectedAddOns || []).map(
            (selectedAddOn) => {
                const addOn = getSelectedAddOn(options, selectedAddOn);
                if (selectedAddOnIds.has(String(addOn._id))) {
                    throw new CheckoutError(
                        "A cart item contains a duplicate extra. Update your cart.",
                        409
                    );
                }
                selectedAddOnIds.add(String(addOn._id));
                return {
                    addOnId: String(addOn._id),
                    name: addOn.name,
                    price: toPaise(addOn.price) / 100,
                };
            }
        );
        const unitPricePaise =
            (variantPricePaise ?? basePricePaise) +
            selectedAddOns.reduce(
                (sum, addOn) => sum + toPaise(addOn.price),
                0
            );
        const itemTotalPaise = unitPricePaise * quantity;
        subtotalPaise += itemTotalPaise;

        return {
            cartItemId: cartItem._id,
            product: product._id,
            productName: product.name,
            image: product.image || "",
            selectedVariant: variant
                ? {
                    variantId: String(variant._id),
                    name: variant.name,
                    price: variantPricePaise / 100,
                }
                : { variantId: "", name: "", price: 0 },
            selectedAddOns,
            quantity,
            unitPrice: unitPricePaise / 100,
            totalPrice: itemTotalPaise / 100,
        };
    });

    const discountedSubtotalPaise = subtotalPaise;
    const subtotal = (discountedSubtotalPaise + discountPaise) / 100;
    const deliveryPricing = calculateDeliveryPricing(
        { isAvailable: true, deliveryArea },
        discountedSubtotalPaise / 100
    );
    if (!deliveryPricing.minimumOrderMet) {
        throw new CheckoutError(
            `Your order must be at least ₹${deliveryPricing.minimumOrderAmount}.`,
            409
        );
    }

    const deliveryChargePaise = toPaise(deliveryPricing.deliveryCharge);
    const totalAmountPaise =
        discountedSubtotalPaise + deliveryChargePaise;

    if (!Number.isSafeInteger(totalAmountPaise) || totalAmountPaise < 1) {
        throw new CheckoutError("The order total is invalid.", 409);
    }

    const checkoutFingerprint = createHash("sha256")
        .update(
            JSON.stringify(
                cart.items.map((item) => ({
                    cartItemId: String(item._id),
                    productId: String(item.product),
                    quantity: Number(item.quantity),
                    variant: item.selectedVariant?.variantId ||
                        item.selectedVariant?.name ||
                        "",
                    addOns: (item.selectedAddOns || [])
                        .map((addOn) => addOn.addOnId || addOn.name)
                        .sort(),
                    lastOrderClearedId: item.lastOrderClearedId || "",
                }))
            )
        )
        .digest("hex");
    const checkoutSnapshotHash = createHash("sha256")
        .update(
            JSON.stringify({
                addressId: String(address._id),
                deliveryAddress: {
                    fullName: address.fullName,
                    phoneNumber: address.phoneNumber,
                    alternatePhone: address.alternatePhone || "",
                    houseNo: address.houseNo,
                    street: address.street,
                    landmark: address.landmark || "",
                    area: address.area,
                    city: address.city,
                    state: address.state,
                    pincode,
                    country: address.country || "India",
                    addressType: address.addressType || "Home",
                },
                deliveryArea: {
                    areaName: deliveryArea.areaName,
                    pincode: deliveryArea.pincode,
                    city: deliveryArea.city,
                    state: deliveryArea.state,
                    estimatedDeliveryTime: deliveryArea.estimatedDeliveryTime,
                },
                items: items.map((item) => ({
                    cartItemId: String(item.cartItemId),
                    productId: String(item.product),
                    productName: item.productName,
                    quantity: item.quantity,
                    unitPricePaise: toPaise(item.unitPrice),
                    totalPricePaise: toPaise(item.totalPrice),
                    variantId: item.selectedVariant.variantId,
                    variantName: item.selectedVariant.name,
                    addOns: item.selectedAddOns
                        .map((addOn) => ({
                            addOnId: addOn.addOnId,
                            name: addOn.name,
                            pricePaise: toPaise(addOn.price),
                        }))
                        .sort((left, right) =>
                            left.addOnId.localeCompare(right.addOnId)
                        ),
                })),
                subtotalPaise: toPaise(subtotal),
                deliveryChargePaise,
                discountPaise,
                totalAmountPaise,
            })
        )
        .digest("hex");

    return {
        items,
        checkoutFingerprint,
        checkoutSnapshotHash,
        deliveryAddressId: address._id,
        deliveryAddress: {
            fullName: address.fullName,
            phoneNumber: address.phoneNumber,
            alternatePhone: address.alternatePhone || "",
            houseNo: address.houseNo,
            street: address.street,
            landmark: address.landmark || "",
            area: address.area,
            city: address.city,
            state: address.state,
            pincode,
            country: address.country || "India",
            addressType: address.addressType || "Home",
        },
        deliveryArea: {
            areaName: deliveryArea.areaName,
            pincode: deliveryArea.pincode,
            city: deliveryArea.city,
            state: deliveryArea.state,
            estimatedDeliveryTime: deliveryArea.estimatedDeliveryTime,
        },
        subtotal,
        deliveryCharge: deliveryChargePaise / 100,
        discount: discountPaise / 100,
        tax: 0,
        totalAmount: totalAmountPaise / 100,
        totalAmountPaise,
        currency: "INR",
    };
};

export const serializeOrder = (order) => ({
    id: String(order._id),
    createdAt: order.createdAt?.toISOString?.() || order.createdAt,
    items: (order.items || []).map((item) => ({
        productName: item.productName,
        image: item.image,
        selectedVariant: item.selectedVariant,
        selectedAddOns: item.selectedAddOns,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
    })),
    deliveryAddress: order.deliveryAddress,
    deliveryArea: order.deliveryArea,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    discount: order.discount,
    tax: order.tax,
    totalAmount: order.totalAmount,
    currency: order.currency,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    razorpayPaymentStatus: order.razorpayPaymentStatus || "",
    orderStatus: order.orderStatus,
    razorpayPaymentId: order.razorpayPaymentId || "",
    paidAt: order.paidAt?.toISOString?.() || order.paidAt || null,
});

export const clearOrderedItemsFromCart = async (order) => {
    if (order.cartClearedAt) return;

    const now = new Date();
    const leaseUntil = new Date(now.getTime() + 60_000);
    const claim = await Order.findOneAndUpdate(
        {
            _id: order._id,
            cartClearedAt: null,
            $or: [
                { cartClearLeaseUntil: null },
                { cartClearLeaseUntil: { $exists: false } },
                { cartClearLeaseUntil: { $lt: now } },
            ],
        },
        { $set: { cartClearLeaseUntil: leaseUntil } },
        { new: true }
    );

    if (!claim) return;

    try {
        const cart = await Cart.findOne({ user: order.user });
        if (cart) {
            for (const orderItem of order.items) {
                const cartItem = cart.items.id(orderItem.cartItemId);
                if (
                    !cartItem ||
                    String(cartItem.product) !== String(orderItem.product) ||
                    cartItem.lastOrderClearedId === String(order._id)
                ) {
                    continue;
                }

                const remainingQuantity = Math.max(
                    0,
                    Number(cartItem.quantity) - Number(orderItem.quantity)
                );
                cartItem.lastOrderClearedId = String(order._id);
                if (remainingQuantity === 0) {
                    cart.items.pull({ _id: cartItem._id });
                } else {
                    cartItem.quantity = remainingQuantity;
                    const unitPricePaise =
                        toPaise(
                            cartItem.selectedVariant?.name
                                ? cartItem.selectedVariant.price
                                : cartItem.basePrice
                        ) +
                        (cartItem.selectedAddOns || []).reduce(
                            (sum, addOn) => sum + toPaise(addOn.price),
                            0
                        );
                    cartItem.totalPrice =
                        (unitPricePaise * remainingQuantity) / 100;
                }
            }

            cart.subtotal =
                cart.items.reduce(
                    (sum, item) => sum + toPaise(item.totalPrice),
                    0
                ) / 100;
            cart.totalItems = cart.items.reduce(
                (sum, item) => sum + Number(item.quantity),
                0
            );
            await cart.save();
        }

        await Order.updateOne(
            { _id: order._id, cartClearLeaseUntil: leaseUntil },
            {
                $set: { cartClearedAt: new Date() },
                $unset: { cartClearLeaseUntil: 1 },
            }
        );
    } catch (error) {
        await Order.updateOne(
            { _id: order._id, cartClearLeaseUntil: leaseUntil },
            { $unset: { cartClearLeaseUntil: 1 } }
        );
        throw error;
    }
};

export const confirmRazorpayOrder = async (
    order,
    payment,
    verificationMethod
) => {
    const updatedOrder = await Order.findOneAndUpdate(
        {
            _id: order._id,
            paymentMethod: "razorpay",
            paymentStatus: "pending",
            orderStatus: "pending_payment",
        },
        {
            $set: {
                paymentStatus: "paid",
                orderStatus: "placed",
                razorpayPaymentId: payment.id,
                razorpayPaymentStatus: payment.status,
                razorpayPaymentMethod: payment.method || "",
                paymentVerificationMethod: verificationMethod,
                razorpayPaymentCheckedAt: new Date(),
                paidAt: new Date(),
            },
        },
        { new: true, runValidators: true }
    );

    if (updatedOrder) {
        await clearOrderedItemsFromCart(updatedOrder);
        try {
            await Promise.all([
                createNotification({
                    userId: updatedOrder.user,
                    orderId: updatedOrder._id,
                    title: "Payment Successful",
                    message: "Your payment for FoodiGo order has been completed successfully.",
                    type: "payment",
                    eventKey: `razorpay-payment-success:${updatedOrder._id}`,
                }),
                createNotification({
                    userId: updatedOrder.user,
                    orderId: updatedOrder._id,
                    title: "Order Placed Successfully",
                    message: "Your FoodiGo order has been placed successfully.",
                    type: "order",
                    eventKey: `razorpay-order-placed:${updatedOrder._id}`,
                }),
            ]);
        } catch (notificationError) {
            console.error("Razorpay success notifications failed:", notificationError);
        }
        return updatedOrder;
    }

    const currentOrder = await Order.findById(order._id);
    if (
        currentOrder?.paymentStatus === "paid" &&
        currentOrder.razorpayPaymentId === payment.id
    ) {
        await clearOrderedItemsFromCart(currentOrder);
        try {
            await Promise.all([
                createNotification({
                    userId: currentOrder.user,
                    orderId: currentOrder._id,
                    title: "Payment Successful",
                    message: "Your payment for FoodiGo order has been completed successfully.",
                    type: "payment",
                    eventKey: `razorpay-payment-success:${currentOrder._id}`,
                }),
                createNotification({
                    userId: currentOrder.user,
                    orderId: currentOrder._id,
                    title: "Order Placed Successfully",
                    message: "Your FoodiGo order has been placed successfully.",
                    type: "order",
                    eventKey: `razorpay-order-placed:${currentOrder._id}`,
                }),
            ]);
        } catch (notificationError) {
            console.error("Razorpay retry notifications failed:", notificationError);
        }
        return currentOrder;
    }

    throw new CheckoutError(
        "This payment is already linked to a different order state.",
        409
    );
};
