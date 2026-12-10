
import { createSlice } from "@reduxjs/toolkit";

import {
    createSlider,
    deleteSlider,
    fetchSliderById,
    fetchSliders,
    updateSlider,
    fetchActiveSliders,
} from "@/redux/action/sliderAction";

const initialState = {
    slider: null,
    sliders: [],
    activeSliders: [],
    isLoading: true,
    isFetching: true,
    fetchStatus: "idle",
    isSuccess: false,
    isError: false,
    errorMessage: "",
};

const sliderSlice = createSlice({
    name: "slider",

    initialState,

    reducers: {
        resetSliderState: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
        },
    },

    extraReducers: (builder) => {
        builder

            .addCase(fetchSliders.pending, (state) => {
                state.isFetching = true;
                state.fetchStatus = "loading";
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(fetchSliders.fulfilled, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "succeeded";
                state.sliders = action.payload;
            })

            .addCase(fetchSliders.rejected, (state, action) => {
                state.isFetching = false;
                state.fetchStatus = "failed";
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to fetch sliders";
            })

            .addCase(fetchSliderById.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(fetchSliderById.fulfilled, (state) => {
                state.isFetching = false;
            })
            .addCase(fetchSliderById.rejected, (state, action) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to fetch slider";
            })

            // CREATE SLIDER
            .addCase(createSlider.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
            })

            .addCase(createSlider.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.slider = action.payload.slider;

                if (action.payload.slider) {
                    state.sliders.unshift(
                        action.payload.slider
                    );
                }
            })

            .addCase(createSlider.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;

                state.errorMessage =
                    action.payload ||
                    "Failed to create slider";
            });

        builder
            .addCase(updateSlider.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateSlider.fulfilled, (state, action) => {
                state.isLoading = false;
                state.sliders = state.sliders.map((slider) =>
                    slider._id === action.payload._id ? action.payload : slider
                );
            })
            .addCase(updateSlider.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to update slider";
            })
            .addCase(deleteSlider.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(deleteSlider.fulfilled, (state, action) => {
                state.isLoading = false;
                state.sliders = state.sliders.filter(
                    (slider) => slider._id !== action.payload
                );
            })
            .addCase(deleteSlider.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to delete slider";
            });

        builder.addCase(fetchActiveSliders.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })

        .addCase(fetchActiveSliders.fulfilled, (state, action) => {
            state.isLoading = false;
            state.activeSliders = action.payload;
            state.isSuccess = true;
        })

        .addCase(fetchActiveSliders.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.errorMessage = action.payload;
            })
    },
});

export const { resetSliderState } = sliderSlice.actions;

export default sliderSlice.reducer;
