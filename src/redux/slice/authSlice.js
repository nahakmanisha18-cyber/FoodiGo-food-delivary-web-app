
import { createSlice } from "@reduxjs/toolkit";
import { registerUser, loginUser, logoutUser, googleLoginUser } from "../action/authAction";

const initialState = {
    user: null,

    isLoading: false,
    isSuccess: false,
    isError: false,
    logoutSuccess: false,
    errorMessage: "",
    successMessage: "",
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        resetAuthState: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.successMessage = "";
        },
        clearAuth: (state) => {
            state.user = null;
            state.isSuccess = false;
            state.isError = false;
            state.errorMessage = "";
            state.successMessage = "";
            state.logoutSuccess = false;
        },
    },

    extraReducers: (builder) => {
        builder

            // REGISTER PENDING
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
                state.successMessage = "";
            })

            // REGISTER SUCCESS
            .addCase(registerUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.user = action.payload.user;
                state.successMessage = action.payload.message;
            })

            // REGISTER FAILED
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;

                state.errorMessage = action.payload;
            });
        builder
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
                state.successMessage = "";
            })

            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.isError = false;

                state.user = action.payload.user;
                state.successMessage = action.payload.message;
            })

            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isSuccess = false;
                state.isError = true;
                state.errorMessage = action.payload;
            })
            .addCase(logoutUser.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.errorMessage = "";
                state.logoutSuccess = false;
            })

            .addCase(logoutUser.fulfilled, (state) => {
                state.isLoading = false;
                state.user = null;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
                state.successMessage = "";
                state.logoutSuccess = true;
            })

            .addCase(logoutUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.errorMessage = action.payload;
                state.logoutSuccess = false;
            });
            
        builder.addCase(googleLoginUser.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
                state.errorMessage = "";
                state.successMessage = "";
            })

        .addCase(googleLoginUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isSuccess = true;
            state.isError = false;

            state.user = action.payload.user;
            state.successMessage = action.payload.message;
        })

        .addCase(googleLoginUser.rejected, (state, action) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = true;

            state.errorMessage = action.payload;
        })

},
});

export const { resetAuthState, clearAuth } = authSlice.actions;

export default authSlice.reducer;