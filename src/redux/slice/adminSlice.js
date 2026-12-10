import { createSlice } from "@reduxjs/toolkit";
import {
    getAdminDashboard,
    getAdminProfile,
    updateAdminPassword,
    updateAdminProfile,
} from "../action/adminAction";

const initialState = {
    profile: null,
    isFetchingProfile: false,
    isUpdatingProfile: false,
    isUpdatingPassword: false,
    profileStatus: "idle",
    dashboard: null,
    dashboardStatus: "idle",
    dashboardErrorMessage: "",
    dashboardPeriod: "7d",
    dashboardRequestId: null,
    isError: false,
    errorMessage: "",
};

const adminSlice = createSlice({
    name: "admin",
    initialState,
    reducers: {
        setAdminProfile: (state, action) => {
            state.profile = action.payload;
        },
        clearAdminError: (state) => {
            state.isError = false;
            state.errorMessage = "";
        },
        clearAdminState: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAdminDashboard.pending, (state, action) => {
                state.dashboardStatus = "loading";
                state.dashboardErrorMessage = "";
                state.dashboardPeriod = action.meta.arg?.period || "7d";
                state.dashboardRequestId = action.meta.requestId;
            })
            .addCase(getAdminDashboard.fulfilled, (state, action) => {
                if (state.dashboardRequestId !== action.meta.requestId) return;
                state.dashboardStatus = "succeeded";
                state.dashboard = action.payload;
                state.dashboardPeriod = action.payload.period;
                state.dashboardErrorMessage = "";
                state.dashboardRequestId = null;
            })
            .addCase(getAdminDashboard.rejected, (state, action) => {
                if (state.dashboardRequestId !== action.meta.requestId) return;
                state.dashboardStatus = "failed";
                state.dashboardErrorMessage =
                    action.payload || "Failed to load dashboard data";
                state.dashboardRequestId = null;
            })
            .addCase(getAdminProfile.pending, (state) => {
                state.isFetchingProfile = true;
                state.profileStatus = "loading";
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getAdminProfile.fulfilled, (state, action) => {
                state.isFetchingProfile = false;
                state.profileStatus = "succeeded";
                state.profile = action.payload;
            })
            .addCase(getAdminProfile.rejected, (state, action) => {
                state.isFetchingProfile = false;
                state.profileStatus = "failed";
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to get admin profile";
            })
            .addCase(updateAdminProfile.pending, (state) => {
                state.isUpdatingProfile = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateAdminProfile.fulfilled, (state, action) => {
                state.isUpdatingProfile = false;
                state.profile = action.payload.user;
            })
            .addCase(updateAdminProfile.rejected, (state, action) => {
                state.isUpdatingProfile = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to update admin profile";
            })
            .addCase(updateAdminPassword.pending, (state) => {
                state.isUpdatingPassword = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(updateAdminPassword.fulfilled, (state) => {
                state.isUpdatingPassword = false;
            })
            .addCase(updateAdminPassword.rejected, (state, action) => {
                state.isUpdatingPassword = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Failed to update admin password";
            });
    },
});

export const { setAdminProfile, clearAdminError, clearAdminState } = adminSlice.actions;
export default adminSlice.reducer;
