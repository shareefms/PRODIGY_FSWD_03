import { MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { api } from "../api.js";

const initialForm = {
  name: "",
  email: "",
  topic: "Delivery",
  message: ""
};

export default function SupportPanel() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submitTicket(event) {
    event.preventDefault();
    setLoading(true);
    setNotice("");
    setError("");

    try {
      const response = await api.createSupportTicket(form);
      setNotice(`Ticket created: ${response.ticket.ticketNumber}`);
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="service-panel" id="support">
      <div className="section-title">
        <MessageCircle size={19} aria-hidden="true" />
        <h2>Customer Support</h2>
      </div>

      <form className="support-form" onSubmit={submitTicket}>
        <div className="form-grid">
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Name"
            required
          />
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="Email"
            required
          />
        </div>
        <select value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })}>
          <option>Delivery</option>
          <option>Product quality</option>
          <option>Payment</option>
          <option>Returns</option>
        </select>
        <textarea
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          placeholder="How can we help?"
          rows="4"
          required
        />
        <button className="secondary-button icon-label" type="submit" disabled={loading} title="Send support request">
          <Send size={16} aria-hidden="true" />
          {loading ? "Sending..." : "Send"}
        </button>
        {notice && <p className="form-message">{notice}</p>}
        {error && <p className="form-message error">{error}</p>}
      </form>
    </section>
  );
}
