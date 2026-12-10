
"use client";

import { useState } from "react";
// import Image from "next/image";

const foodItems = [
    {
        id: 1,
        name: "Classic Veg Burger",
        image: "/foods/images.jpg",
        rating: "4.5",
        reviews: "1.2k+",
        price: 89,
    },
    {
        id: 2,
        name: "Margherita Pizza",
        image: "/foods/pizza.jpg",
        rating: "4.7",
        reviews: "2.3k+",
        price: 149,
    },
    {
        id: 3,
        name: "Chili Potato",
        image: "/foods/3.jpg",
        rating: "4.6",
        reviews: "1.8k+",
        price: 199,
    },
    {
        id: 4,
        name: "French Fries",
        image: "/foods/French.jpg",
        rating: "4.3",
        reviews: "980+",
        price: 79,
    },
    {
        id: 5,
        name: "Cold Coffee",
        image: "/foods/Cold-Coffee.jpg",
        rating: "4.4",
        reviews: "1.5k+",
        price: 99,
    },
    {
        id: 6,
        name: "Cheese Burger Wraps",
        image: "/foods/wraps.webp",
        rating: "4.5",
        reviews: "850+",
        price: 119,
    },
    {
        id: 7,
        name: "Chocolate Cup Cake",
        image: "/foods/2.jpg",
        rating: "4.6",
        reviews: "1.1k+",
        price: 159,
    },
    {
        id: 8,
        name: "Masala Dosa",
        image: "/foods/masala-dosa.webp",
        rating: "4.7",
        reviews: "2k+",
        price: 99,
    },
    {
        id: 9,
        name: "Paneer Tikka",
        image: "/foods/Paneer-Tikka.jpg",
        rating: "4.5",
        reviews: "750+",
        price: 179,
    },
    {
        id: 10,
        name: "Chocolate Dessert",
        image: "/foods/Chocolate.png",
        rating: "4.8",
        reviews: "1.6k+",
        price: 129,
    },
];

export default function PopularDishes() {
    const [favorites, setFavorites] = useState([]);
    const [cart, setCart] = useState({});

    const toggleFavorite = (id) => {
        setFavorites((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const addToCart = (id) => {
        setCart((prev) => ({
            ...prev,
            [id]: (prev[id] || 0) + 1,
        }));
    };

    return (
        <section className="popular-dishes-section" id="popular-dishes">
            <div className="dishes-container">

                {/* SECTION HEADER */}
                <div className="dishes-header">
                    <div>
                        <h2>Popular Dishes</h2>
                        <p>Discover our most loved delicious meals</p>
                    </div>

                    <a href="#all-foods" className="view-all-link">
                        View All
                        <i className="bi bi-arrow-right"></i>
                    </a>
                </div>

                {/* FOOD CARDS */}
                <div className="food-card-grid">
                    {foodItems.map((food) => (
                        <article className="food-card" key={food.id}>

                            {/* IMAGE */}
                            <div className="food-image-wrapper">
                                <img
                                    src={food.image}
                                    alt={food.name}
                                    className="food-card-image"
                                />

                                <button
                                    type="button"
                                    className={`favorite-button ${favorites.includes(food.id) ? "is-favorite" : ""
                                        }`}
                                    onClick={() => toggleFavorite(food.id)}
                                    aria-label={
                                        favorites.includes(food.id)
                                            ? "Remove from favorites"
                                            : "Add to favorites"
                                    }
                                >
                                    <i
                                        className={
                                            favorites.includes(food.id)
                                                ? "bi bi-heart-fill"
                                                : "bi bi-heart"
                                        }
                                    ></i>
                                </button>
                            </div>

                            {/* FOOD DETAILS */}
                            <div className="food-card-details">

                                <h3 title={food.name}>{food.name}</h3>

                                <div className="food-rating">
                                    <i className="bi bi-star-fill"></i>
                                    <span>{food.rating}</span>
                                    <span className="food-reviews">
                                        ({food.reviews})
                                    </span>
                                </div>

                                <div className="food-card-bottom">
                                    <span className="food-price">₹{food.price}</span>

                                    <button
                                        type="button"
                                        className="add-food-button"
                                        onClick={() => addToCart(food.id)}
                                        aria-label={`Add ${food.name} to cart`}
                                    >
                                        {cart[food.id] ? cart[food.id] : "+"}
                                    </button>
                                </div>

                            </div>
                        </article>
                    ))}
                </div>

            </div>
        </section>
    );
}
