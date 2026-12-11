import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slice/authSlice";
import sliderReducer from "./slice/sliderSlice";
import categoryReducer from "./slice/categorySlice";
import productReducer from "./slice/productSlice";
import userReducer from "./slice/userSlice";
import userProfileReducer from "./slice/userProfileSlice";
import adminReducer from "./slice/adminSlice";
import productOptionReducer from "./slice/productOptionSlice";
import cartReducer from "./slice/cartSlice";
import deliveryAreaReducer from "./slice/deliveryAreaSlice";
import orderReducer from "./slice/orderSlice";
import notificationReducer from "./slice/notificationSlice";


export const store = configureStore({
    reducer: {
        authstore: authReducer,
        sliderstore: sliderReducer,
        categorystore: categoryReducer,
        productstore: productReducer,
        userstore: userReducer,
        userProfilestore: userProfileReducer,
        adminstore: adminReducer,
        productOptionstore: productOptionReducer,  
        cartstore: cartReducer, 
        deliveryAreastore: deliveryAreaReducer,
        orderstore: orderReducer,
        notificationstore: notificationReducer,
    },
});