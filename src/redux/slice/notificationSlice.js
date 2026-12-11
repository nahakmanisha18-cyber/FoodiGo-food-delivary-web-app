import { createSlice } from "@reduxjs/toolkit";
import {
    getAllNotifications,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from "../action/notificationAction";

const initialState = {
    notifications: [],
    unreadCount: 0,
    pagination: null,
    isLoading: false,
    isSuccess: false,
    isError: false,
    errorMessage: "",
    successMessage: "",
};

const notificationSlice = createSlice({
    name: "notification",
    initialState,
    reducers: {
        clearNotificationState: (state) => {
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.successMessage = "";
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllNotifications.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
            })
            .addCase(getAllNotifications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.notifications = action.payload.notifications || [];
                state.unreadCount = action.payload.unreadCount || 0;
                state.pagination = action.payload.pagination || null;
            })
            .addCase(getAllNotifications.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage =
                    action.payload || "Could not load notifications.";
            })
            .addCase(markNotificationAsRead.fulfilled, (state, action) => {
                const notification = action.payload.notification;
                state.notifications = state.notifications.map((item) =>
                    item._id === notification._id
                        ? { ...item, ...notification }
                        : item
                );
                state.unreadCount = action.payload.unreadCount || 0;
            })
            .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
                const now = new Date().toISOString();
                state.notifications = state.notifications.map((item) => ({
                    ...item,
                    isRead: true,
                    readAt: item.readAt || now,
                }));
                state.unreadCount = 0;
                state.successMessage = "All notifications marked as read.";
            });
    },
});

export const { clearNotificationState } = notificationSlice.actions;
export default notificationSlice.reducer;
