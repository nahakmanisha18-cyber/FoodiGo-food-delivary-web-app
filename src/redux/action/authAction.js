
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";



export const registerUser = createAsyncThunk(
    "auth/register",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/auth/register",
                formData
            );

            return response.data;

        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        }
    }
);

export const loginUser = createAsyncThunk(
    "auth/login",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/auth/login",
                formData,
                {
                    withCredentials: true,
                }
            );

            return response.data;

        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        }
    }
);


export const logoutUser = createAsyncThunk(
    "auth/logout",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post("/api/auth/logout");

            return response.data;

        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                "Logout failed. Please try again."
            );
        }
    }
);


export const googleLoginUser = createAsyncThunk(
    "auth/googleLogin",
    async (credential, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/auth/google",
                { credential },
                {
                    withCredentials: true,
                }
            );

            return response.data;

        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                "Google login failed. Please try again."
            );
        }
    }
);
