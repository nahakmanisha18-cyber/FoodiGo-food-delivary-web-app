
import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
    {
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

        basePrice: {
            type: Number,
            required: true,
            min: 0,
        },

        stockQuantity: {
            type: Number,
            default: 0,
            min: 0,
        },

        // Selected variant (Small, Medium, Large)
        selectedVariant: {
            variantId: {
                type: String,
                default: "",
            },
            name: {
                type: String,
                default: "",
            },
            price: {
                type: Number,
                default: 0,
                min: 0,
            },
            originalPrice: {
                type: Number,
                default: 0,
                min: 0,
            },
        },

        // Selected add-ons (Extra Cheese, etc.)
        selectedAddOns: [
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
        ],

        lastOrderClearedId: {
            type: String,
            default: "",
        },

        quantity: {
            type: Number,
            default: 1,
            min: 1,
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { timestamps: true }
);

const cartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        items: [cartItemSchema],

        subtotal: {
            type: Number,
            default: 0,
            min: 0,
        },

        totalItems: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    { timestamps: true }
);

const Cart =
    mongoose.models.Cart ||
    mongoose.model("Cart", cartSchema);

export default Cart;
