"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/redux/action/authAction";
import { setAdminProfile } from "@/redux/slice/adminSlice";
import Sidebar from "@/Components/Admin/SideBar/Sidebar";
import "../Dashboard/Dashboard.css";

export default function Header({ user, children }) {
    const router = useRouter();
    const dispatch = useDispatch();
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const { isLoading: isLoggingOut } = useSelector((state) => state.authstore);
    const { profile } = useSelector((state) => state.adminstore);
    const [profileImageFailed, setProfileImageFailed] = useState(false);
    const searchContainerRef = useRef(null);
    const searchInputRef = useRef(null);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const displayUser = profile || user;
    const displayName =
        displayUser?.name || displayUser?.email?.split("@")[0] || "Food Lover";
    const currentPage = pathname.split("/").filter(Boolean).pop();
    const deliveryAreaPageName =
        pathname.startsWith("/admin/delivery-area/edit/")
            ? "Edit Delivery Area"
            : null;
    const pageName = deliveryAreaPageName || ({
        admin: "Dashboard",
        categories: "Categories",
        products: "Products",
        slider: "Sliders",
        "delivery-area": "Delivery Areas",
        create: "Add Delivery Area",
        users: "Users",
        profile: "My Profile",
    }[currentPage] || (
        currentPage
            ? currentPage[0].toUpperCase() + currentPage.slice(1)
            : "Dashboard"
    ));

    useEffect(() => {
        dispatch(setAdminProfile(user));
    }, [dispatch, user]);

    useEffect(() => {
        setProfileImageFailed(false);
    }, [displayUser?.profileImage]);

    useEffect(() => {
        if (query.trim().length < 2) {
            setResults([]);
            setIsSearching(false);
            setSearchError("");
            return undefined;
        }

        const controller = new AbortController();
        const timeout = window.setTimeout(async () => {
            setIsSearching(true);
            setSearchError("");

            try {
                const response = await fetch(
                    `/api/admin/search?q=${encodeURIComponent(query.trim())}`,
                    { signal: controller.signal }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Search failed.");
                }

                setResults(data.results || []);
            } catch (error) {
                if (error.name !== "AbortError") {
                    setResults([]);
                    setSearchError(error.message || "Search failed.");
                }
            } finally {
                if (!controller.signal.aborted) setIsSearching(false);
            }
        }, 250);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [query]);

    useEffect(() => {
        const handlePointerDown = (event) => {
            if (!searchContainerRef.current?.contains(event.target)) {
                setIsSearchOpen(false);
            }
        };
        const handleShortcut = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                searchInputRef.current?.focus();
                setIsSearchOpen(true);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleShortcut);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleShortcut);
        };
    }, []);

    const handleSearchKeyDown = (event) => {
        if (event.key === "ArrowDown" && results.length) {
            event.preventDefault();
            setSelectedIndex((current) => (current + 1) % results.length);
        } else if (event.key === "ArrowUp" && results.length) {
            event.preventDefault();
            setSelectedIndex((current) =>
                current <= 0 ? results.length - 1 : current - 1
            );
        } else if (event.key === "Enter" && selectedIndex >= 0) {
            event.preventDefault();
            router.push(results[selectedIndex].href);
            setIsSearchOpen(false);
        } else if (event.key === "Escape") {
            setIsSearchOpen(false);
            searchInputRef.current?.blur();
        }
    };

    const handleLogout = async () => {
        try {
            await dispatch(logoutUser()).unwrap();
            router.replace("/");
            router.refresh();
        } catch (error) {
            console.error("Logout Error:", error);
        }
    };

    return (
        <div className="dashboard-layout">
            <header className="dashboard-header">
                <button
                    className="dashboard-menu-toggle"
                    type="button"
                    aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"}
                    aria-expanded={menuOpen}
                    aria-controls="dashboard-sidebar"
                    onClick={() => setMenuOpen((isOpen) => !isOpen)}
                >
                    <i
                        className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`}
                        aria-hidden="true"
                    />
                </button>

                <h1 className="dashboard-page-title">{pageName}</h1>

                <Link
                    className="dashboard-header-brand"
                    href="/admin"
                    aria-label="FoodiGo admin dashboard"
                >
                    <img src="/2.png" alt="" />
                    <img src="/1.png" alt="FoodiGo" />
                </Link>

                <div className="dashboard-search-container" ref={searchContainerRef}>
                    <div className="dashboard-search">
                        <i className="bi bi-search" aria-hidden="true" />
                        <input
                            ref={searchInputRef}
                            type="search"
                            aria-label="Search dashboard"
                            aria-expanded={isSearchOpen}
                            aria-controls="dashboard-search-results"
                            aria-autocomplete="list"
                            placeholder="Search products, categories, users..."
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setSelectedIndex(-1);
                                setIsSearchOpen(true);
                            }}
                            onFocus={() => setIsSearchOpen(true)}
                            onKeyDown={handleSearchKeyDown}
                        />
                    </div>

                    {isSearchOpen && query.trim().length >= 2 && (
                        <div
                            className="dashboard-search-results"
                            id="dashboard-search-results"
                            role="listbox"
                            aria-label="Search results"
                        >
                            <div className="dashboard-search-results-heading">
                                <span>Search results</span>
                                {!isSearching && results.length > 0 && (
                                    <span>{results.length} found</span>
                                )}
                            </div>
                            {isSearching ? (
                                <p className="dashboard-search-message" role="status">
                                    <span className="dashboard-search-spinner" />
                                    Searching...
                                </p>
                            ) : searchError ? (
                                <p className="dashboard-search-message is-error" role="alert">
                                    {searchError}
                                </p>
                            ) : results.length ? (
                                <ul>
                                    {results.map((result, index) => (
                                        <li key={`${result.type}-${result.id}`}>
                                            <Link
                                                className={`dashboard-search-result${index === selectedIndex ? " is-selected" : ""}`}
                                                href={result.href}
                                                role="option"
                                                aria-selected={index === selectedIndex}
                                                onClick={() => setIsSearchOpen(false)}
                                                onMouseEnter={() => setSelectedIndex(index)}
                                            >
                                                <span className="dashboard-search-result-copy">
                                                    <strong>{result.title}</strong>
                                                    <small>{result.subtitle}</small>
                                                </span>
                                                <span className="dashboard-search-result-type">
                                                    {result.type}
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="dashboard-search-message">
                                    No results found for “{query.trim()}”.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <Link
                    className="dashboard-user"
                    href="/admin/profile"
                    aria-label={`Open ${displayName}'s profile`}
                >
                    <span className="dashboard-user-avatar" aria-hidden="true">
                        {displayUser?.profileImageSource &&
                        displayUser?.profileImage &&
                        !profileImageFailed ? (
                            <img
                                src={displayUser.profileImage}
                                alt=""
                                onError={() => setProfileImageFailed(true)}
                            />
                        ) : (
                            <i className="bi bi-person-fill" />
                        )}
                    </span>
                    <span className="dashboard-user-name">{displayName}</span>
                </Link>
            </header>
            <Sidebar
                isOpen={menuOpen}
                isLoading={isLoggingOut}
                onClose={() => setMenuOpen(false)}
                onLogout={handleLogout}
            />
            <main className="dashboard-main">{children}</main>
        </div>
    );
}
