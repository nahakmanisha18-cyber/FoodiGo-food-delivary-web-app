"use client";

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getAllProducts } from "@/redux/action/productAction";
import { getAllCategories } from "@/redux/action/categoryAction";
import FoodCard from "@/Components/Common/FoodCard";
import "./Menu.css";

export default function Menu() {
    const dispatch = useDispatch();
    const router = useRouter();
    const searchParams = useSearchParams();
    const categorySlug = searchParams.get("category");
    const [maxPrice, setMaxPrice] = useState(1000);
    const [spiceLevel, setSpiceLevel] = useState("");
    const [dietary, setDietary] = useState([]);

    const { products = [], isFetching } = useSelector(
        (state) => state.productstore
    );
    const { categories = [] } = useSelector(
        (state) => state.categorystore
    );

    useEffect(() => {
        dispatch(getAllCategories());
    }, [dispatch]);

    useEffect(() => {
        dispatch(
            getAllProducts(categorySlug ? { category: categorySlug } : {})
        );
    }, [dispatch, categorySlug]);

    const priceLimit = useMemo(() => {
        const prices = products
            .map((product) => Number(product.discountPrice || product.price))
            .filter((price) => Number.isFinite(price));

        if (prices.length === 0) return 1000;
        return Math.max(100, Math.ceil(Math.max(...prices)));
    }, [products]);

    useEffect(() => {
        setMaxPrice((current) => Math.min(priceLimit, current || priceLimit));
    }, [priceLimit]);

    const selectedCategory = categories.find((category) => {
        if (!categorySlug) return false;

        const categoryName = String(category.name || "").toLowerCase();
        const normalizedName = categoryName.replaceAll(" ", "-");
        const param = String(categorySlug).toLowerCase();

        return (
            category.slug === categorySlug ||
            String(category._id) === categorySlug ||
            normalizedName === param ||
            categoryName === param
        );
    });

    const heading = selectedCategory?.name
        || (categorySlug ? categorySlug.replaceAll("-", " ") : "Explore Our Menu");

    const matchesDietary = (product, preference) => {
        const searchableText = [
            product.name,
            product.description,
            ...(product.ingredients || []),
        ].join(" ").toLowerCase();

        if (preference === "Vegetarian") {
            return String(product.foodType).toLowerCase() === "veg";
        }
        if (preference === "Vegan") {
            return String(product.foodType).toLowerCase() === "veg"
                && !searchableText.includes("egg")
                && !searchableText.includes("milk")
                && !searchableText.includes("cheese")
                && !searchableText.includes("cream")
                && !searchableText.includes("chicken")
                && !searchableText.includes("mutton")
                && !searchableText.includes("fish");
        }
        if (preference === "Gluten-Free") {
            return searchableText.includes("gluten")
                || searchableText.includes("gluten-free");
        }
        if (preference === "Dairy-Free") {
            return !searchableText.includes("milk")
                && !searchableText.includes("cheese")
                && !searchableText.includes("cream")
                && !searchableText.includes("ghee");
        }
        return true;
    };

    const filteredProducts = products.filter((product) => {
        const price = Number(product.discountPrice || product.price);
        if (price > maxPrice) return false;

        if (spiceLevel) {
            const searchableText = [
                product.spiceLevel,
                product.name,
                product.description,
                ...(product.ingredients || []),
            ].join(" ").toLowerCase();

            if (!searchableText.includes(spiceLevel.toLowerCase())) {
                return false;
            }
        }

        if (dietary.length > 0) {
            return dietary.every((preference) =>
                matchesDietary(product, preference)
            );
        }

        return true;
    });

    const toggleDietary = (preference) => {
        setDietary((current) =>
            current.includes(preference)
                ? current.filter((item) => item !== preference)
                : [...current, preference]
        );
    };

    const clearFilters = () => {
        setMaxPrice(priceLimit);
        setSpiceLevel("");
        setDietary([]);
        router.push("/user/menu");
    };

    const rangeProgress = priceLimit > 0
        ? (maxPrice / priceLimit) * 100
        : 0;

    return (
        <div className="user-menu-page">
            <section className="user-menu-header">
                <span className="user-menu-eyebrow">Our Menu</span>
                <h1>{heading}</h1>
            </section>

            <div className="user-menu-layout">
                <aside className="user-menu-filter">
                    

                    <div className="user-menu-filter-section">
                        <h2>Price Range</h2>
                        <input
                            type="range"
                            min="0"
                            max={priceLimit}
                            value={maxPrice}
                            onChange={(event) => setMaxPrice(Number(event.target.value))}
                            className="user-menu-price-range"
                            style={{ "--range-progress": `${rangeProgress}%` }}
                            aria-label="Maximum price"
                        />
                        <div className="user-menu-price-labels">
                            <span>₹0</span>
                            <span>₹{maxPrice}</span>
                        </div>
                    </div>

                    <div className="user-menu-filter-section">
                        <h2>Spice Level</h2>
                        <div className="user-menu-spice-options">
                            {["Mild", "Medium", "Hot"].map((level) => (
                                <button
                                    key={level}
                                    type="button"
                                    className={spiceLevel === level ? "active" : ""}
                                    onClick={() =>
                                        setSpiceLevel((current) =>
                                            current === level ? "" : level
                                        )
                                    }
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="user-menu-filter-section">
                        <h2>Dietary</h2>
                        <div className="user-menu-dietary-list">
                            {["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"].map(
                                (preference) => (
                                    <label key={preference}>
                                        <input
                                            type="checkbox"
                                            checked={dietary.includes(preference)}
                                            onChange={() => toggleDietary(preference)}
                                        />
                                        <span>{preference}</span>
                                    </label>
                                )
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="user-menu-clear-filter"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </aside>

                <div className="user-menu-products">
                    {isFetching ? (
                        <div className="user-products-grid">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="food-card-skeleton">
                                    <div className="food-card-skeleton-img"></div>
                                    <div className="food-card-skeleton-title"></div>
                                    <div className="food-card-skeleton-meta"></div>
                                    <div className="food-card-skeleton-btn"></div>
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <div className="user-products-grid">
                            {filteredProducts.map((product) => (
                                <FoodCard
                                    key={product._id}
                                    product={product}
                                    onToggleWishlist={() => {}}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="user-menu-empty">
                            <i className="bi bi-basket"></i>
                            <h2>No products found</h2>
                            <p>Try changing or clearing the selected filters.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}