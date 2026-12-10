const categories = [
  { name: "Burgers", image: "/categories/Burger.webp" },
  { name: "Pizza", image: "/categories/pizza.png" },
  { name: "Fries", image: "/categories/French.png" },
  { name: "Chilli Potato", image: "/categories/Chilli-Potato.png" },
  { name: "Dosa", image: "/categories/Dosa.webp" },
  { name: "Drinks", image: "/categories/Drink.png" },
  { name: "Desserts", image: "/categories/Desserts.avif" },
  { name: "Wraps", image: "/categories/Wraps.webp" },

];

export default function Category() {
  return (
    <section className="category-section" aria-labelledby="category-title">
      <h2 className="category-heading" id="category-title">
        Explore Categories
      </h2>
      <div
        className="category-grid"
        role="region"
        aria-label="Food categories"
        tabIndex={0}
      >
        {categories.map((category) => (
          <article className="category-card" key={category.name}>
            <div className="category-image-frame">
              <img src={category.image} alt={category.name} loading="lazy" />
            </div>
            <h3>{category.name}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
