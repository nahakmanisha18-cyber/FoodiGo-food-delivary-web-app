
import { createSlice } from "@reduxjs/toolkit";

import {
    createProduct,
    fetchProductById,
    getAllProducts,
    updateProduct,
    deleteProduct,
    getProductDetails,
} from "../action/productAction";

const initialState = {
    product: null,
    products: [],
    productDetails: null,
    isLoading: false,
    isFetching: true,
    fetchStatus: "idle",
    isSuccess: false,
    isError: false,
    errorMessage: "",

    isUpdated: false,
    isDeleted: false,
};

const productSlice = createSlice({
    name: "product",
    initialState,

    reducers: {
        // Reset Status
        resetProductState: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.isUpdated = false;
            state.isDeleted = false;
        },

        // Clear Selected Product
        clearSelectedProduct: (state) => {
            state.product = null;
        },
    },

    extraReducers: (builder) => {
        builder

            // =================================
            // CREATE PRODUCT
            // =================================

            .addCase(createProduct.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(createProduct.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;

                state.product = action.payload.product;

                if (action.payload.product) {
                    state.products.unshift(
                        action.payload.product
                    );
                }
            })

            .addCase(createProduct.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // =================================
            // GET ALL PRODUCTS
            // =================================

            .addCase(getAllProducts.pending, (state) => {
                state.isFetching = true;
                state.fetchStatus = "loading";
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(getAllProducts.fulfilled, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "succeeded";
                state.isSuccess = true;

                state.products = action.payload.products || [];
            })

            .addCase(getAllProducts.rejected, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "failed";
                state.isError = true;
                state.errorMessage = action.payload;
            })

            .addCase(fetchProductById.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(fetchProductById.fulfilled, (state, action) => {
                state.isFetching = false;
                state.product = action.payload;
            })

            .addCase(fetchProductById.rejected, (state, action) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // =================================
            // UPDATE PRODUCT
            // =================================

            .addCase(updateProduct.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isUpdated = false;
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(updateProduct.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isUpdated = true;

                const updatedProduct = action.payload.product;

                if (updatedProduct) {
                    state.product = updatedProduct;

                    state.products = state.products.map((item) =>
                        item._id === updatedProduct._id
                            ? updatedProduct
                            : item
                    );
                }
            })

            .addCase(updateProduct.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // =================================
            // DELETE PRODUCT
            // =================================

            .addCase(deleteProduct.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isDeleted = false;
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isDeleted = true;

                const deletedId = action.payload.id;

                state.products = state.products.filter(
                    (item) => item._id !== deletedId
                );

                if (state.product?._id === deletedId) {
                    state.product = null;
                }
            })

            .addCase(deleteProduct.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            });
            // GET PRODUCT DETAILS

        builder.addCase(getProductDetails.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = "";
                state.productDetails = null;
            })

        .addCase(getProductDetails.fulfilled, (state, action) => {
            state.isFetching = false;
            state.isSuccess = true;
            state.productDetails = action.payload.product;
        })

        .addCase(getProductDetails.rejected, (state, action) => {
            state.isFetching = false;
            state.isError = true;
            state.errorMessage =
                action.payload || "Failed to fetch product details.";
        })
},
});

export const {
    resetProductState,
    clearSelectedProduct,
} = productSlice.actions;

export default productSlice.reducer;
