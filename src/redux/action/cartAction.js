
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Get token from browser storage
const getRequestConfig = () => {
    if (typeof window === "undefined") {
        return { withCredentials: true };
    }

    const token =
        sessionStorage.getItem("TOKEN") ||
        localStorage.getItem("TOKEN");

    return {
        withCredentials: true,
        headers: {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "application/json",
        },
    };
};

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message ||
        error.message ||
        fallback
    );
};

// 1. Create Cart - Add product
export const createCart = createAsyncThunk(
    "cart/createCart",
    async (cartData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/cart/create",
                cartData,
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to add product to cart")
            );
        }
    }
);

// 2. Update Cart - Update quantity
export const updateCart = createAsyncThunk(
    "cart/updateCart",
    async ({ itemId, quantity }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `/api/cart/update/${itemId}`,
                { quantity },
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update cart")
            );
        }
    }
);

// 3. Delete Cart - Remove item
export const deleteCart = createAsyncThunk(
    "cart/deleteCart",
    async (itemId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(
                `/api/cart/delete/${itemId}`,
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to remove cart item")
            );
        }
    }
);

// 4. Get Cart - Current user's cart
export const getCart = createAsyncThunk(
    "cart/getCart",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/cart/get",
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch cart")
            );
        }
    }
);

// 5. Get All Carts - Admin
export const getAllCarts = createAsyncThunk(
    "cart/getAllCarts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/cart/getAll",
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch all carts")
            );
        }
    }
);
