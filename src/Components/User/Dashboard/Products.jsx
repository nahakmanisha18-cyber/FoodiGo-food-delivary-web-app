"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { getAllProducts } from "@/redux/action/productAction";
import FoodCard from "@/Components/Common/FoodCard";

export default function Products({ title = "Popular Dishes", limit }) {
    const dispatch = useDispatch();

    const { products = [], isFetching } = useSelector(
        (state) => state.productstore
    );

    useEffect(() => {
        dispatch(getAllProducts());
    }, [dispatch]);

    const handleToggleWishlist = (product) => {
        console.log("Toggle wishlist:", product);
    };

    const displayProducts = limit ? products.slice(0, limit) : products;

    if (isFetching || (!products || products.length === 0)) {
        if (!isFetching && (!products || products.length === 0)) {
            return null;
        }
        return (
            <section className="user-products-section">
                <div className="user-products-header">
                    <h2 className="user-products-title">{title}</h2>
                </div>
                <div className="user-products-grid">
                    {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="food-card-skeleton">
                            <div className="food-card-skeleton-img"></div>
                            <div className="food-card-skeleton-title"></div>
                            <div className="food-card-skeleton-meta"></div>
                            <div className="food-card-skeleton-btn"></div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (!products || products.length === 0) {
        return null;
    }

    return (
        <section className="user-products-section">
            <div className="user-products-header">
                <h2 className="user-products-title">{title}</h2>
                <Link href="/menu" className="user-products-view-all">
                    View All <i className="bi bi-arrow-right"></i>
                </Link>
            </div>

            <div className="user-products-grid">
                {displayProducts.map((prod) => (
                    <FoodCard
                        key={prod._id}
                        product={prod}
                        onToggleWishlist={handleToggleWishlist}
                    />
                ))}
            </div>
        </section>
    );
}
