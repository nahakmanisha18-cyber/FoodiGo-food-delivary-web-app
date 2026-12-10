
import { createSlice } from "@reduxjs/toolkit";

import {
    createCart,
    updateCart,
    deleteCart,
    getCart,
    getAllCarts,
} from "../action/cartAction";

const initialState = {
    cart: null,
    carts: [],

    totalItems: 0,
    subtotal: 0,
    hasFetched: false,

    isLoading: false,
    isSuccess: false,
    isError: false,

    errorMessage: "",
    successMessage: "",
};

const cartSlice = createSlice({
    name: "cart",
    initialState,

    reducers: {
        resetCartState: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.successMessage = "";
        },

        clearCart: (state) => {
            state.cart = null;
            state.totalItems = 0;
            state.subtotal = 0;
            state.hasFetched = false;
        },
    },

    extraReducers: (builder) => {
        builder

            // CREATE CART
            .addCase(createCart.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(createCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.cart = action.payload.cart;
                state.totalItems = action.payload.cart?.totalItems || 0;
                state.subtotal = action.payload.cart?.subtotal || 0;
                state.hasFetched = false;
                state.successMessage = action.payload.message;
            })
            .addCase(createCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // UPDATE CART
            .addCase(updateCart.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.cart = action.payload.cart;
                state.totalItems = action.payload.cart?.totalItems || 0;
                state.subtotal = action.payload.cart?.subtotal || 0;
                state.hasFetched = false;
                state.successMessage = action.payload.message;
            })
            .addCase(updateCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // DELETE CART ITEM
            .addCase(deleteCart.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(deleteCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.cart = action.payload.cart;
                state.totalItems = action.payload.cart?.totalItems || 0;
                state.subtotal = action.payload.cart?.subtotal || 0;
                state.hasFetched = false;
                state.successMessage = action.payload.message;
            })
            .addCase(deleteCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // GET CART
            .addCase(getCart.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.cart = action.payload.cart;
                state.totalItems = action.payload.totalItems || 0;
                state.subtotal = action.payload.subtotal || 0;
                state.hasFetched = true;
            })
            .addCase(getCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
                state.hasFetched = true;
            })

            // GET ALL CARTS (ADMIN)
            .addCase(getAllCarts.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getAllCarts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.carts = action.payload.carts || [];
            })
            .addCase(getAllCarts.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
            });
    },
});

export const { resetCartState, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
