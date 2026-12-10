"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import { logoutUser } from "@/redux/action/authAction";
import { clearUserProfile } from "@/redux/slice/userProfileSlice";

const navigation = [
    { label: "Dashboard", href: "/user", icon: "bi-speedometer2" },
    { label: "My Orders", href: "/user/orders", icon: "bi-receipt" },
    { label: "Wishlist", href: "/user/wishlist", icon: "bi-heart" },
    { label: "My Profile", href: "/user/profile", icon: "bi-person" },
    { label: "Shopping Cart", href: "/user/cart", icon: "bi-bag" },
];

export default function UserSidebar({ isOpen, onClose }) {
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useDispatch();
    const { isLoading: isLoggingOut } = useSelector((state) => state.authstore);
    const { showError } = useFeedback();

    const handleLogout = async () => {
        try {
            await dispatch(logoutUser()).unwrap();
            dispatch(clearUserProfile());
            onClose();
            router.replace("/login");
            router.refresh();
        } catch (error) {
            showError(error || "Logout failed. Please try again.");
        }
    };

    return (
        <>
            <button
                className={`user-site-backdrop${isOpen ? " is-open" : ""}`}
                type="button"
                aria-label="Close navigation"
                aria-hidden={!isOpen}
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
            />
            <aside
                className={`user-site-sidebar${isOpen ? " is-open" : ""}`}
                id="user-site-sidebar"
                aria-label="User navigation"
            >
                <Link className="user-site-brand" href="/user" onClick={onClose}>
                    <img src="/2.png" alt="" />
                    <img src="/1.png" alt="FoodiGo" />
                </Link>

                <nav className="user-site-navigation" aria-label="Account navigation">
                    {navigation.map((item) => {
                        const active =
                            item.href === "/user"
                                ? pathname === "/user"
                                : pathname === item.href ||
                                  pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                className={`user-site-navigation-link${active ? " is-active" : ""}`}
                                href={item.href}
                                key={item.href}
                                aria-current={active ? "page" : undefined}
                                onClick={onClose}
                            >
                                <i className={`bi ${item.icon}`} aria-hidden="true" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="user-site-sidebar-bottom">
                    <button
                        className="user-site-logout"
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                    >
                        <i className="bi bi-box-arrow-left" aria-hidden="true" />
                        <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
