"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import UserHeader from "../Header/UserHeader";
import UserSidebar from "../Sidebbar/UserSidebar";
import CartDrawer from "@/Components/User/Cart/CartDrawer";
import { setUserProfile } from "@/redux/slice/userProfileSlice";
import "./UserDashboard.css";


export function UserDashboardShell({ children, user }) {
    const dispatch = useDispatch();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

    useEffect(() => {
        dispatch(setUserProfile(user));
    }, [dispatch, user]);

    return (
        <div className="user-site-layout">
            <UserHeader
                user={user}
                sidebarOpen={sidebarOpen}
                onMenuToggle={() => setSidebarOpen((isOpen) => !isOpen)}
                onCartOpen={() => setCartDrawerOpen(true)}
                isCartDrawerOpen={cartDrawerOpen}
            />
            <CartDrawer
                isOpen={cartDrawerOpen}
                onClose={() => setCartDrawerOpen(false)}
            />
            <UserSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />
            <main className="user-site-main">{children}</main>
        </div>
    );
}
