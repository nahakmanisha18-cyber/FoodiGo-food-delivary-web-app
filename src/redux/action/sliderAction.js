"use client";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchSliders = createAsyncThunk(
    "slider/fetchSliders",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/admin/slider/all", {
                withCredentials: true,
            });

            return response.data.sliders;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch sliders"
            );
        }
    }
);

export const fetchSliderById = createAsyncThunk(
    "slider/fetchSliderById",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/api/admin/slider/edit/${id}`, {
                withCredentials: true,
            });

            return response.data.slider;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch slider"
            );
        }
    }
);

export const createSlider = createAsyncThunk(
    "slider/createSlider",
    async (sliderData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/admin/slider/create",
                sliderData,
                { withCredentials: true }
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to create slider"
            );
        }
    }
);

export const updateSlider = createAsyncThunk(
    "slider/updateSlider",
    async ({ id, sliderData }, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                `/api/admin/slider/edit/${id}`,
                sliderData,
                { withCredentials: true }
            );

            return response.data.slider;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to update slider"
            );
        }
    }
);

export const deleteSlider = createAsyncThunk(
    "slider/deleteSlider",
    async (id, { rejectWithValue }) => {
        try {
            await axios.delete(`/api/admin/slider/delete/${id}`, {
                withCredentials: true,
            });

            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to delete slider"
            );
        }
    }
);

export const fetchActiveSliders = createAsyncThunk(
    "slider/fetchActiveSliders",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/slider/active");

            return response.data.sliders;

        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch active sliders"
            );
        }
    }
);