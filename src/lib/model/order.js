import mongoose from "mongoose";

const orderAddOnSchema = new mongoose.Schema(
    {
        addOnId: {
            type: String,
            default: "",
        },
        name: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const orderItemSchema = new mongoose.Schema(
    {
        cartItemId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        productName: {
            type: String,
            required: true,
        },
        image: {
            type: String,
            default: "",
        },
        selectedVariant: {
            variantId: { type: String, default: "" },
            name: { type: String, default: "" },
            price: { type: Number, default: 0, min: 0 },
        },
        selectedAddOns: {
            type: [orderAddOnSchema],
            default: [],
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const deliveryAddressSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        phoneNumber: { type: String, required: true },
        alternatePhone: { type: String, default: "" },
        houseNo: { type: String, required: true },
        street: { type: String, required: true },
        landmark: { type: String, default: "" },
        area: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        country: { type: String, default: "India" },
        addressType: { type: String, default: "Home" },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        checkoutRequestId: {
            type: String,
            required: true,
        },
        checkoutFingerprint: {
            type: String,
            required: true,
        },
        checkoutSnapshotHash: {
            type: String,
            required: true,
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items) => items.length > 0,
                message: "An order must contain at least one item.",
            },
        },
        deliveryAddressId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        deliveryAddress: {
            type: deliveryAddressSchema,
            required: true,
        },
        deliveryArea: {
            areaName: { type: String, required: true },
            pincode: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            estimatedDeliveryTime: { type: Number, required: true },
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        deliveryCharge: {
            type: Number,
            required: true,
            min: 0,
        },
        discount: {
            type: Number,
            default: 0,
            min: 0,
        },
        tax: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        totalAmountPaise: {
            type: Number,
            required: true,
            min: 1,
        },
        currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
        },
        paymentMethod: {
            type: String,
            enum: ["cod", "razorpay"],
            required: true,
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "paid"],
            default: "pending",
        },
        orderStatus: {
            type: String,
            enum: [
                "pending_payment",
                "placed",
                "preparing",
                "out_for_delivery",
                "delivered",
                "cancelled",
            ],
            required: true,
        },
        razorpayOrderId: {
            type: String,
            default: undefined,
        },
        razorpayOrderStatus: {
            type: String,
            enum: ["not_created", "creating", "created", "unknown"],
            default: "not_created",
        },
        razorpayOrderCreationLeaseUntil: {
            type: Date,
            default: null,
        },
        razorpayPaymentId: {
            type: String,
            default: undefined,
        },
        razorpayPaymentStatus: {
            type: String,
            default: "",
        },
        razorpayPaymentCheckedAt: {
            type: Date,
            default: null,
        },
        razorpayPaymentMethod: {
            type: String,
            default: "",
        },
        paymentVerificationMethod: {
            type: String,
            enum: ["", "signature", "razorpay_api"],
            default: "",
        },
        paidAt: {
            type: Date,
            default: null,
        },
        cartClearedAt: {
            type: Date,
            default: null,
        },
        cartClearLeaseUntil: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

orderSchema.index(
    { user: 1, checkoutRequestId: 1 },
    { unique: true }
);
orderSchema.index(
    { user: 1, checkoutFingerprint: 1 },
    { unique: true }
);
orderSchema.index(
    { user: 1 },
    {
        unique: true,
        partialFilterExpression: { orderStatus: "pending_payment" },
    }
);
orderSchema.index(
    { razorpayOrderId: 1 },
    { unique: true, sparse: true }
);
orderSchema.index(
    { razorpayPaymentId: 1 },
    { unique: true, sparse: true }
);
orderSchema.index({ user: 1, createdAt: -1 });

const Order =
    mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
