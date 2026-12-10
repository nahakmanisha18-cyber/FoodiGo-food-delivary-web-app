"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { getCart } from "@/redux/action/cartAction";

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
