import { createSlice } from "@reduxjs/toolkit";
import { getAllUsers } from "../action/userAction";

const initialState = {
    users: [],
    count: 0,
    isLoading: false,
    errorMessage: "",
    fetchStatus: "idle",
};

const userSlice = createSlice({
    name: "users",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getAllUsers.pending, (state) => {
                state.isLoading = true;
                state.errorMessage = "";
                state.fetchStatus = "loading";
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.isLoading = false;
                state.users = action.payload.users;
                state.count = action.payload.count;
                state.fetchStatus = "succeeded";
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.isLoading = false;
                state.errorMessage =
                    action.payload || "Failed to fetch users.";
                state.fetchStatus = "failed";
            });
    },
});

export default userSlice.reducer;
