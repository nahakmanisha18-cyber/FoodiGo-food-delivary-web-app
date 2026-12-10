import { createSlice } from "@reduxjs/toolkit";
import {
    createCodOrder,
    createRazorpayOrder,
    getUserOrders,
    reconcileRazorpayPayment,
    verifyRazorpayPayment,
} from "../action/orderAction";

const initialState = {
    activeOrder: null,
    orders: [],
    operationStatus: "idle",
    ordersStatus: "idle",
    reconciliationStatus: "idle",
    canRetryPayment: false,
    errorMessage: "",
    ordersErrorMessage: "",
};

const orderSlice = createSlice({
    name: "order",
    initialState,
    reducers: {
        clearOrderError: (state) => {
            state.errorMessage = "";
        },
        clearActiveOrder: (state) => {
            state.activeOrder = null;
            state.operationStatus = "idle";
            state.reconciliationStatus = "idle";
            state.canRetryPayment = false;
            state.errorMessage = "";
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createCodOrder.pending, (state) => {
                state.operationStatus = "loading";
                state.errorMessage = "";
            })
            .addCase(createCodOrder.fulfilled, (state, action) => {
                state.operationStatus = "succeeded";
                state.activeOrder = action.payload.order;
            })
            .addCase(createCodOrder.rejected, (state, action) => {
                state.operationStatus = "failed";
                state.errorMessage =
                    action.payload || "Could not place the COD order.";
            })
            .addCase(createRazorpayOrder.pending, (state) => {
                state.operationStatus = "loading";
                state.errorMessage = "";
                state.canRetryPayment = false;
            })
            .addCase(createRazorpayOrder.fulfilled, (state, action) => {
                state.operationStatus = "succeeded";
                state.activeOrder = action.payload.order;
            })
            .addCase(createRazorpayOrder.rejected, (state, action) => {
                state.operationStatus = "failed";
                state.errorMessage =
                    action.payload || "Could not create the payment order.";
            })
            .addCase(verifyRazorpayPayment.pending, (state) => {
                state.operationStatus = "loading";
                state.errorMessage = "";
            })
            .addCase(verifyRazorpayPayment.fulfilled, (state, action) => {
                state.operationStatus = "succeeded";
                state.activeOrder = action.payload.order;
            })
            .addCase(verifyRazorpayPayment.rejected, (state, action) => {
                state.operationStatus = "failed";
                state.errorMessage =
                    action.payload || "Could not verify the payment.";
            })
            .addCase(reconcileRazorpayPayment.pending, (state) => {
                state.reconciliationStatus = "loading";
                state.errorMessage = "";
            })
            .addCase(reconcileRazorpayPayment.fulfilled, (state, action) => {
                state.reconciliationStatus = action.payload.status;
                state.canRetryPayment = Boolean(action.payload.canRetry);
                if (action.payload.order) {
                    state.activeOrder = action.payload.order;
                }
            })
            .addCase(reconcileRazorpayPayment.rejected, (state, action) => {
                state.reconciliationStatus = "failed";
                state.canRetryPayment = false;
                state.errorMessage =
                    action.payload || "Could not reconcile the payment.";
            })
            .addCase(getUserOrders.pending, (state) => {
                state.ordersStatus = "loading";
                state.ordersErrorMessage = "";
            })
            .addCase(getUserOrders.fulfilled, (state, action) => {
                state.ordersStatus = "succeeded";
                state.orders = action.payload.orders || [];
            })
            .addCase(getUserOrders.rejected, (state, action) => {
                state.ordersStatus = "failed";
                state.ordersErrorMessage =
                    action.payload || "Could not load your orders.";
            });
    },
});

export const { clearActiveOrder, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
