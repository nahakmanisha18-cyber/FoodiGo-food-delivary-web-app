const restaurants = [
  {
    name: "Spice Garden",
    cuisine: "North Indian · Tandoori",
    rating: "4.8",
    deliveryTime: "25–30 min",
    priceForTwo: "₹300 for two",
    image: "/restaurants/north.jpg",
    alt: "Freshly grilled paneer tikka with herbs",
    offer: "20% OFF",
  },
  {
    name: "Bella Italia",
    cuisine: "Italian · Pizza · Pasta",
    rating: "4.7",
    deliveryTime: "30–35 min",
    priceForTwo: "₹400 for two",
    image: "/restaurants/pizza.webp",
    alt: "Freshly baked Italian pizza",
    offer: "Free delivery",
  },
  {
    name: "Burger Barn",
    cuisine: "Burgers · Fast Food",
    rating: "4.6",
    deliveryTime: "20–25 min",
    priceForTwo: "₹250 for two",
    image: "/restaurants/burger-barn.jpg",
    alt: "Juicy burgers with fresh vegetables",
    offer: "15% OFF",
  },
  {
    name: "Dosa House",
    cuisine: "South Indian · Dosa",
    rating: "4.7",
    deliveryTime: "25–30 min",
    priceForTwo: "₹200 for two",
    image: "/restaurants/Dosa.jpg",
    alt: "Crispy masala dosa with chutney",
    offer: "Top rated",
  },
];

export default function Restaurants() {
  return (
    <section
      className="restaurants-section"
      id="restaurants"
      aria-labelledby="restaurants-title"
    >
      <div className="restaurants-heading">
        <div>
          <span className="restaurants-eyebrow">GOOD FOOD, NEAR YOU</span>
          <h2 id="restaurants-title">Popular Restaurants</h2>
          <p>Find a new favourite from the best kitchens around you.</p>
        </div>
      </div>

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
          <article className="restaurant-card" key={restaurant.name}>
            <div className="restaurant-image-wrap">
              <img
                src={restaurant.image}
                alt={restaurant.alt}
                loading="lazy"
              />
              <span className="restaurant-offer">{restaurant.offer}</span>
              <span className="restaurant-rating">
                <i className="bi bi-star-fill" aria-hidden="true" />
                {restaurant.rating}
              </span>
            </div>
            <div className="restaurant-details">
              <h3>{restaurant.name}</h3>
              <p className="restaurant-cuisine">{restaurant.cuisine}</p>
              <div className="restaurant-meta">
                <span>
                  <i className="bi bi-clock" aria-hidden="true" />
                  {restaurant.deliveryTime}
                </span>
                <span className="restaurant-meta-divider" aria-hidden="true" />
                <span>{restaurant.priceForTwo}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
