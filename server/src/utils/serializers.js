export function serializeProduct(product) {
  const value = typeof product.toJSON === "function" ? product.toJSON() : { ...product };
  const reviews = Array.isArray(value.reviews) ? value.reviews : [];
  const ratingTotal = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
  const averageRating = reviews.length ? Number((ratingTotal / reviews.length).toFixed(1)) : 0;

  return {
    ...value,
    id: value.id || value._id?.toString(),
    averageRating,
    reviewCount: reviews.length
  };
}

export function serializeOrder(order) {
  const value = typeof order.toJSON === "function" ? order.toJSON() : { ...order };

  return {
    ...value,
    id: value.id || value._id?.toString()
  };
}

export function serializeTicket(ticket) {
  const value = typeof ticket.toJSON === "function" ? ticket.toJSON() : { ...ticket };

  return {
    ...value,
    id: value.id || value._id?.toString()
  };
}
