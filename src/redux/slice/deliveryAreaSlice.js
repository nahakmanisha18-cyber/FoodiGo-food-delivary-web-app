import { createSlice } from "@reduxjs/toolkit";
import {
    checkDeliveryArea,
    createDeliveryArea,
    deleteDeliveryArea,
    getAllDeliveryAreas,
    updateDeliveryArea,
} from "../action/deliveryAreaAction";

const initialState = {
    deliveryAreas: [],
    checkResult: null,
    checkedPincode: "",
    checkStatus: "idle",
    checkErrorMessage: "",
    checkRequestId: null,
    isLoading: false,
    isFetching: false,
    fetchStatus: "idle",
    isError: false,
    errorMessage: "",
};

const deliveryAreaSlice = createSlice({
    name: "deliveryArea",
    initialState,
    reducers: {
        clearDeliveryCheck: (state) => {
            state.checkResult = null;
            state.checkedPincode = "";
            state.checkStatus = "idle";
            state.checkErrorMessage = "";
            state.checkRequestId = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(checkDeliveryArea.pending, (state, action) => {
                state.checkResult = null;
                state.checkedPincode = String(action.meta.arg || "");
                state.checkStatus = "loading";
                state.checkErrorMessage = "";
                state.checkRequestId = action.meta.requestId;
            })
            .addCase(checkDeliveryArea.fulfilled, (state, action) => {
                if (state.checkRequestId !== action.meta.requestId) return;
                state.checkResult = action.payload;
                state.checkedPincode = String(action.meta.arg || "");
                state.checkStatus = "succeeded";
                state.checkErrorMessage = "";
                state.checkRequestId = null;
            })
            .addCase(checkDeliveryArea.rejected, (state, action) => {
                if (state.checkRequestId !== action.meta.requestId) return;
                state.checkResult = null;
                state.checkedPincode = String(action.meta.arg || "");
                state.checkStatus = "failed";
                state.checkErrorMessage =
                    action.payload || "Failed to check delivery availability.";
                state.checkRequestId = null;
            })
            .addCase(getAllDeliveryAreas.pending, (state) => {
                state.isFetching = true;
                state.fetchStatus = "loading";
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getAllDeliveryAreas.fulfilled, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "succeeded";
                state.deliveryAreas = action.payload.deliveryAreas || [];
            })
            .addCase(getAllDeliveryAreas.rejected, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "failed";
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to fetch delivery areas.";
            })
            .addCase(createDeliveryArea.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(createDeliveryArea.fulfilled, (state, action) => {
                state.isLoading = false;
                if (action.payload.deliveryArea) {
                    state.deliveryAreas.unshift(action.payload.deliveryArea);
                }
            })
            .addCase(createDeliveryArea.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to create delivery area.";
            })
            .addCase(updateDeliveryArea.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateDeliveryArea.fulfilled, (state, action) => {
                state.isLoading = false;
                const updatedArea = action.payload.deliveryArea;
                if (updatedArea) {
                    state.deliveryAreas = state.deliveryAreas.map((area) =>
                        String(area._id) === String(updatedArea._id)
                            ? updatedArea
                            : area
                    );
                }
            })
            .addCase(updateDeliveryArea.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to update delivery area.";
            })
            .addCase(deleteDeliveryArea.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(deleteDeliveryArea.fulfilled, (state, action) => {
                state.isLoading = false;
                state.deliveryAreas = state.deliveryAreas.filter(
                    (area) => String(area._id) !== String(action.payload.id)
                );
            })
            .addCase(deleteDeliveryArea.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to delete delivery area.";
            });
    },
});

export const { clearDeliveryCheck } = deliveryAreaSlice.actions;
export default deliveryAreaSlice.reducer;
