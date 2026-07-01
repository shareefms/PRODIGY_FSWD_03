import { MessageCircle, PackageSearch, ShoppingCart, Store, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "./api.js";
import CartDrawer from "./components/CartDrawer.jsx";
import OrderTracking from "./components/OrderTracking.jsx";
import ProductCard from "./components/ProductCard.jsx";
import ProductFilters from "./components/ProductFilters.jsx";
import SupportPanel from "./components/SupportPanel.jsx";
import { useCart } from "./hooks/useCart.js";

const initialFilters = {
  search: "",
  category: "All",
  sort: "featured",
  maxPrice: "",
  inStock: false
};

export default function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const cart = useCart();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api
      .getProducts(filters)
      .then((response) => {
        if (active) {
          setProducts(response.products);
          setCategories(response.categories);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  async function handleReview(productId, review) {
    const response = await api.addReview(productId, review);
    setProducts((currentProducts) =>
      currentProducts.map((product) => (product.id === productId ? response.product : product))
    );
  }

  function addToCart(product) {
    cart.addItem(product);
    setCartOpen(true);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#products">
          <span className="brand-mark">
            <Store size={22} aria-hidden="true" />
          </span>
          <span>
            <strong>Namma Local Store</strong>
            <small>Fresh essentials, neighborhood makers</small>
          </span>
        </a>

        <nav className="top-actions" aria-label="Store navigation">
          <a href="#tracking">
            <Truck size={17} aria-hidden="true" />
            Track
          </a>
          <a href="#support">
            <MessageCircle size={17} aria-hidden="true" />
            Support
          </a>
          <button className="cart-button" type="button" onClick={() => setCartOpen(true)} title="Open cart">
            <ShoppingCart size={18} aria-hidden="true" />
            <span>{cart.summary.count}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="storefront" id="products">
          <ProductFilters filters={filters} categories={categories} onChange={setFilters} />

          <section className="catalog-panel" aria-live="polite">
            <div className="catalog-heading">
              <div>
                <span className="eyebrow">Open today · 8 AM to 9 PM</span>
                <h1>Shop local favorites</h1>
              </div>
              <div className="catalog-count">
                <PackageSearch size={18} aria-hidden="true" />
                <span>{products.length} items</span>
              </div>
            </div>

            {error && <div className="alert">{error}</div>}

            {loading ? (
              <div className="loading-grid">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="skeleton-card" key={index} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                    onReview={handleReview}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">No products match those filters.</div>
            )}
          </section>
        </section>

        <section className="service-grid">
          <OrderTracking />
          <SupportPanel />
        </section>
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart.items}
        summary={cart.summary}
        onClose={() => setCartOpen(false)}
        onIncrement={cart.increment}
        onDecrement={cart.decrement}
        onRemove={cart.removeItem}
        onClear={cart.clearCart}
      />
    </div>
  );
}
