import { PackageCheck, Search, Truck } from "lucide-react";
import { useState } from "react";
import { api } from "../api.js";
import { formatDate, formatPrice } from "../utils/format.js";

export default function OrderTracking() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackOrder(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setOrder(null);

    try {
      const response = await api.trackOrder(trackingNumber);
      setOrder(response.order);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="service-panel" id="tracking">
      <div className="section-title">
        <Truck size={19} aria-hidden="true" />
        <h2>Order Tracking</h2>
      </div>

      <form className="inline-form" onSubmit={trackOrder}>
        <input
          value={trackingNumber}
          onChange={(event) => setTrackingNumber(event.target.value)}
          placeholder="NLS-2026-AB12CD34"
          required
        />
        <button className="secondary-button icon-label" type="submit" disabled={loading} title="Track order">
          <Search size={16} aria-hidden="true" />
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {message && <p className="form-message error">{message}</p>}

      {order && (
        <div className="tracking-result">
          <div className="tracking-summary">
            <PackageCheck size={22} aria-hidden="true" />
            <div>
              <strong>{order.status}</strong>
              <span>
                {order.trackingNumber} · {formatPrice(order.total)}
              </span>
            </div>
          </div>
          <div className="timeline">
            {order.statusTimeline.map((step) => (
              <div className="timeline-item" key={`${step.status}-${step.timestamp}`}>
                <span />
                <div>
                  <strong>{step.status}</strong>
                  <p>{step.note}</p>
                  <small>{formatDate(step.timestamp)}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
