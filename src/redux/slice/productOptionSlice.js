
import { createSlice } from "@reduxjs/toolkit";

import {
    createProductOption,
    updateProductOption,
    deleteProductOption,
    getAllProductOptions,
    getProductOptionDetails,
} from "../action/productOptionAction";

const initialState = {
    productOptions: [],
    selectedProductOption: null,

    isLoading: false,
    isSuccess: false,
    isError: false,
    errorMessage: "",
    successMessage: "",
};

const productOptionSlice = createSlice({
    name: "productOptionStore",
    initialState,

    reducers: {
        clearProductOptionMessages: (state) => {
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.successMessage = "";
        },

        clearSelectedProductOption: (state) => {
            state.selectedProductOption = null;
        },
    },

    extraReducers: (builder) => {
        builder

            // CREATE
            .addCase(createProductOption.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
                state.errorMessage = "";
            })
            .addCase(createProductOption.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.successMessage = action.payload.message;

                state.productOptions.unshift(action.payload.productOption);
                state.selectedProductOption = action.payload.productOption;
            })
            .addCase(createProductOption.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload || action.error.message;
            })

            // UPDATE
            .addCase(updateProductOption.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
            })
            .addCase(updateProductOption.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.successMessage = action.payload.message;

                const updatedOption = action.payload.productOption;

                state.productOptions = state.productOptions.map((item) =>
                    item._id === updatedOption._id ? updatedOption : item
                );

                state.selectedProductOption = updatedOption;
            })
            .addCase(updateProductOption.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload || action.error.message;
            })

            // DELETE
            .addCase(deleteProductOption.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
            })
            .addCase(deleteProductOption.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.successMessage = action.payload.message;

                state.productOptions = state.productOptions.filter(
                    (item) => item._id !== action.payload.id
                );

                if (
                    state.selectedProductOption?._id === action.payload.id
                ) {
                    state.selectedProductOption = null;
                }
            })
            .addCase(deleteProductOption.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload || action.error.message;
            })

            // GET ALL
            .addCase(getAllProductOptions.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(getAllProductOptions.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.productOptions = action.payload.productOptions;
            })
            .addCase(getAllProductOptions.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload || action.error.message;
            })

            // GET DETAILS
            .addCase(getProductOptionDetails.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.selectedProductOption = null;
            })
            .addCase(getProductOptionDetails.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.selectedProductOption = action.payload.productOption;
            })
            .addCase(getProductOptionDetails.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload || action.error.message;
            });
    },
});

export const {
    clearProductOptionMessages,
    clearSelectedProductOption,
} = productOptionSlice.actions;

export default productOptionSlice.reducer;
