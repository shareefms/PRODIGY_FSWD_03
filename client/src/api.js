const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== false) {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export const api = {
  getProducts(filters) {
    return request(`/products${buildQuery(filters)}`);
  },
  addReview(productId, review) {
    return request(`/products/${productId}/reviews`, {
      method: "POST",
      body: JSON.stringify(review)
    });
  },
  createOrder(order) {
    return request("/orders", {
      method: "POST",
      body: JSON.stringify(order)
    });
  },
  trackOrder(trackingNumber) {
    return request(`/orders/track/${encodeURIComponent(trackingNumber.trim())}`);
  },
  createSupportTicket(ticket) {
    return request("/support", {
      method: "POST",
      body: JSON.stringify(ticket)
    });
  }
};
