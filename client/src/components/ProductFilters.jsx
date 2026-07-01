import { Search, SlidersHorizontal } from "lucide-react";

export default function ProductFilters({ filters, categories, onChange }) {
  function setFilter(name, value) {
    onChange({
      ...filters,
      [name]: value
    });
  }

  return (
    <aside className="filter-panel" aria-label="Product filters">
      <div className="section-title">
        <SlidersHorizontal size={18} aria-hidden="true" />
        <h2>Catalog</h2>
      </div>

      <label className="field">
        <span>Search</span>
        <span className="search-input">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => setFilter("search", event.target.value)}
            placeholder="Mango, soap, coffee"
          />
        </span>
      </label>

      <label className="field">
        <span>Category</span>
        <select value={filters.category} onChange={(event) => setFilter("category", event.target.value)}>
          <option value="All">All products</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Sort</span>
        <select value={filters.sort} onChange={(event) => setFilter("sort", event.target.value)}>
          <option value="featured">Featured first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
          <option value="name">Name A-Z</option>
        </select>
      </label>

      <label className="field">
        <span>Max price</span>
        <select value={filters.maxPrice} onChange={(event) => setFilter("maxPrice", event.target.value)}>
          <option value="">Any price</option>
          <option value="100">Under Rs. 100</option>
          <option value="250">Under Rs. 250</option>
          <option value="500">Under Rs. 500</option>
          <option value="1000">Under Rs. 1,000</option>
        </select>
      </label>

      <label className="check-field">
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(event) => setFilter("inStock", event.target.checked)}
        />
        <span>In stock only</span>
      </label>
    </aside>
  );
}
