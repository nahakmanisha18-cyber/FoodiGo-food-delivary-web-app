
import { createSlice } from "@reduxjs/toolkit";

import {
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory,
} from "../action/categoryAction";

const initialState = {
    category: null,
    categories: [],

    isLoading: false,
    isFetching: true,
    fetchStatus: "idle",
    isSuccess: false,
    isError: false,
    errorMessage: "",

    isUpdated: false,
    isDeleted: false,
};

const categorySlice = createSlice({
    name: "category",
    initialState,

    reducers: {
        resetCategoryState: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.isUpdated = false;
            state.isDeleted = false;
        },

        clearSelectedCategory: (state) => {
            state.category = null;
        },
    },

    extraReducers: (builder) => {
        builder

            // CREATE CATEGORY
            .addCase(createCategory.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(createCategory.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;

                state.category = action.payload.category;

                if (action.payload.category) {
                    state.categories.unshift(
                        action.payload.category
                    );
                }
            })
            .addCase(createCategory.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // GET ALL CATEGORIES
            .addCase(getAllCategories.pending, (state) => {
                state.isFetching = true;
                state.fetchStatus = "loading";
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getAllCategories.fulfilled, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "succeeded";
                state.isSuccess = true;

                state.categories =
                    action.payload.categories || [];
            })
            .addCase(getAllCategories.rejected, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "failed";
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // UPDATE CATEGORY
            .addCase(updateCategory.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isUpdated = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateCategory.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isUpdated = true;

                const updatedCategory = action.payload.category;

                if (updatedCategory) {
                    state.category = updatedCategory;

                    state.categories = state.categories.map(
                        (item) =>
                            item._id === updatedCategory._id
                                ? updatedCategory
                                : item
                    );
                }
            })
            .addCase(updateCategory.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })

            // DELETE CATEGORY
            .addCase(deleteCategory.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isDeleted = false;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isDeleted = true;

                const deletedId = action.payload.id;

                state.categories = state.categories.filter(
                    (item) => item._id !== deletedId
                );

                if (state.category?._id === deletedId) {
                    state.category = null;
                }
            })
            .addCase(deleteCategory.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
            });
    },
});

export const {
    resetCategoryState,
    clearSelectedCategory,
} = categorySlice.actions;

export default categorySlice.reducer;
