import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { api } from "../api.js";
import { formatPrice } from "../utils/format.js";

const initialCustomer = {
  name: "",
  email: "",
  phone: "",
  address: ""
};

export default function CartDrawer({
  open,
  items,
  summary,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onClear
}) {
  const [customer, setCustomer] = useState(initialCustomer);
  const [paymentMethod, setPaymentMethod] = useState("Cash on delivery");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setOrder(null);

    try {
      const response = await api.createOrder({
        customer,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });

      setOrder(response.order);
      setCustomer(initialCustomer);
      onClear();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`drawer-shell ${open ? "open" : ""}`} aria-hidden={!open}>
      <button className="drawer-scrim" type="button" onClick={onClose} aria-label="Close cart" />

      <aside className="cart-drawer" aria-label="Shopping cart">
        <div className="drawer-header">
          <div className="section-title">
            <ShoppingBag size={19} aria-hidden="true" />
            <h2>Cart</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} title="Close cart" aria-label="Close cart">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 && !order ? (
          <div className="empty-state">Your cart is empty.</div>
        ) : (
          <div className="cart-items">
            {items.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {formatPrice(item.price)} / {item.unit}
                  </span>
                  <div className="quantity-controls">
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => onDecrement(item.id)}
                      title="Decrease quantity"
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      <Minus size={15} aria-hidden="true" />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => onIncrement(item.id)}
                      title="Increase quantity"
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      <Plus size={15} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button danger"
                      type="button"
                      onClick={() => onRemove(item.id)}
                      title="Remove item"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="cart-summary">
          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(summary.subtotal)}</strong>
          </div>
          <div>
            <span>Delivery</span>
            <strong>{summary.deliveryFee === 0 ? "Free" : formatPrice(summary.deliveryFee)}</strong>
          </div>
          <div className="total-row">
            <span>Total</span>
            <strong>{formatPrice(summary.total)}</strong>
          </div>
        </div>

        {order && (
          <div className="success-box">
            <strong>Order placed</strong>
            <span>Tracking number: {order.trackingNumber}</span>
          </div>
        )}

        {items.length > 0 && (
          <form className="checkout-form" onSubmit={submitOrder}>
            <input
              value={customer.name}
              onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
              placeholder="Full name"
              required
            />
            <input
              type="email"
              value={customer.email}
              onChange={(event) => setCustomer({ ...customer, email: event.target.value })}
              placeholder="Email"
              required
            />
            <input
              value={customer.phone}
              onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
              placeholder="Phone"
              required
            />
            <textarea
              value={customer.address}
              onChange={(event) => setCustomer({ ...customer, address: event.target.value })}
              placeholder="Delivery address"
              rows="3"
              required
            />
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              <option>Cash on delivery</option>
              <option>UPI on delivery</option>
              <option>Card on delivery</option>
            </select>
            <button className="primary-button full-button" type="submit" disabled={submitting}>
              {submitting ? "Placing order..." : "Place order"}
            </button>
            {error && <p className="form-message error">{error}</p>}
          </form>
        )}
      </aside>
    </div>
  );
}
