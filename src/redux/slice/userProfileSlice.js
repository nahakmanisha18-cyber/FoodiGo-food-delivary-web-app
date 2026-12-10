import { createSlice } from "@reduxjs/toolkit";
import {
    addUserAddress,
    getUserProfile,
    updateUserPassword,
    updateUserProfile,
} from "../action/userProfileAction";

const initialState = {
    profile: null,
    isFetching: false,
    isUpdating: false,
    isUpdatingPassword: false,
    status: "idle",
    errorMessage: "",
};

const userProfileSlice = createSlice({
    name: "userProfile",
    initialState,
    reducers: {
        setUserProfile: (state, action) => {
            state.profile = action.payload;
        },
        clearUserProfile: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getUserProfile.pending, (state) => {
                state.isFetching = true;
                state.status = "loading";
                state.errorMessage = "";
            })
            .addCase(getUserProfile.fulfilled, (state, action) => {
                state.isFetching = false;
                state.status = "succeeded";
                state.profile = action.payload;
            })
            .addCase(getUserProfile.rejected, (state, action) => {
                state.isFetching = false;
                state.status = "failed";
                state.errorMessage =
                    action.payload || "Failed to get user profile.";
            })
            .addCase(updateUserProfile.pending, (state) => {
                state.isUpdating = true;
                state.errorMessage = "";
            })
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                state.isUpdating = false;
                state.profile = action.payload;
            })
            .addCase(updateUserProfile.rejected, (state, action) => {
                state.isUpdating = false;
                state.errorMessage =
                    action.payload || "Failed to update user profile.";
            })
            .addCase(addUserAddress.fulfilled, (state, action) => {
                if (state.profile) {
                    state.profile.addresses = action.payload.addresses || [];
                }
            })
            .addCase(addUserAddress.rejected, (state, action) => {
                state.errorMessage =
                    action.payload || "Failed to save delivery address.";
            })
            .addCase(updateUserPassword.pending, (state) => {
                state.isUpdatingPassword = true;
                state.errorMessage = "";
            })
            .addCase(updateUserPassword.fulfilled, (state) => {
                state.isUpdatingPassword = false;
            })
            .addCase(updateUserPassword.rejected, (state, action) => {
                state.isUpdatingPassword = false;
                state.errorMessage =
                    action.payload || "Failed to change password.";
            });
    },
});

export const { setUserProfile, clearUserProfile } = userProfileSlice.actions;
export default userProfileSlice.reducer;
