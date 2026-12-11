"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { getCart } from "@/redux/action/cartAction";
import {
    getAllNotifications,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from "@/redux/action/notificationAction";
import NotificationList from "@/Components/User/Notification/NotificationList";

const pageTitles = {
    user: "Dashboard",
    orders: "My Orders",
    wishlist: "Wishlist",
    profile: "My Profile",
    form: "Edit Profile",
    cart: "Shopping Cart",
};

export default function UserHeader({
    user,
    sidebarOpen,
    onMenuToggle,
    onCartOpen,
    isCartDrawerOpen,
}) {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const profile = useSelector((state) => state.userProfilestore.profile);
    const cartCount = useSelector((state) => state.cartstore.totalItems);
    const notificationState = useSelector(
        (state) => state.notificationstore
    );
    const [notificationOpen, setNotificationOpen] = useState(false);
    const currentUser = profile || user;
    const [imageFailed, setImageFailed] = useState(false);
    const routeName = pathname.split("/").filter(Boolean).pop() || "user";
    const pageTitle = pageTitles[routeName] || "Dashboard";
    const displayName = currentUser?.name || "User";

    useEffect(() => {
        setImageFailed(false);
    }, [currentUser?.profileImage]);

    useEffect(() => {
        dispatch(getCart());
        dispatch(getAllNotifications());
    }, [dispatch]);

    return (
        <header className="user-site-header">
            <button
                className="user-site-menu-button"
                type="button"
                aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={sidebarOpen}
                aria-controls="user-site-sidebar"
                onClick={onMenuToggle}
            >
                <i className={`bi ${sidebarOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" />
            </button>

            <h1 className="user-site-page-title">{pageTitle}</h1>

            <label className="user-site-search">
                <i className="bi bi-search" aria-hidden="true" />
                <input
                    type="search"
                    placeholder="Search products..."
                    aria-label="Search products"
                />
            </label>

            <div className="user-site-header-actions">
                <div className="user-site-notification-wrapper">
                    <button
                        className="user-site-icon-link"
                        type="button"
                        onClick={() => {
                            setNotificationOpen((isOpen) => !isOpen);
                            if (!notificationOpen) {
                                dispatch(getAllNotifications());
                            }
                        }}
                        aria-label={`Notifications${notificationState.unreadCount ? `, ${notificationState.unreadCount} unread` : ""}`}
                        aria-expanded={notificationOpen}
                        title="Notifications"
                    >
                        <i className="bi bi-bell" aria-hidden="true" />
                        {notificationState.unreadCount > 0 && (
                            <span className="user-site-notification-count">
                                {notificationState.unreadCount > 99
                                    ? "99+"
                                    : notificationState.unreadCount}
                            </span>
                        )}
                    </button>
                    {notificationOpen && (
                        <NotificationList
                            notifications={notificationState.notifications}
                            isLoading={notificationState.isLoading}
                            onRead={(notificationId) =>
                                dispatch(markNotificationAsRead(notificationId))
                            }
                            onReadAll={() =>
                                dispatch(markAllNotificationsAsRead())
                            }
                        />
                    )}
                </div>
                <button
                    className="user-site-icon-link"
                    type="button"
                    onClick={onCartOpen}
                    aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ""}`}
                    title={cartCount ? `Cart (${cartCount})` : "Cart"}
                    aria-expanded={isCartDrawerOpen}
                    aria-controls="cart-drawer"
                >
                    <i className="bi bi-cart3" aria-hidden="true" />
                    {cartCount > 0 && (
                        <span className="user-site-cart-count">
                            {cartCount > 99 ? "99+" : cartCount}
                        </span>
                    )}
                </button>
                <Link
                    className="user-site-profile-link"
                    href="/user/profile"
                    aria-label={`Open ${displayName}'s profile`}
                    title={displayName}
                >
                    <span className="user-site-avatar" aria-hidden="true">
                        {currentUser?.profileImageSource &&
                        currentUser?.profileImage &&
                        !imageFailed ? (
                            <img
                                src={currentUser.profileImage}
                                alt=""
                                onError={() => setImageFailed(true)}
                            />
                        ) : (
                            <i className="bi bi-person-fill" />
                        )}
                    </span>
                </Link>
            </div>
        </header>
    );
}
