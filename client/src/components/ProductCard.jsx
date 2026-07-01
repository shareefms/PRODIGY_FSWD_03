import { MessageSquareText, Plus, Star } from "lucide-react";
import { useState } from "react";
import { formatDate, formatPrice } from "../utils/format.js";

function Rating({ value, count }) {
  return (
    <div className="rating" aria-label={`${value || "No"} star rating`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          aria-hidden="true"
          fill={star <= Math.round(value) ? "currentColor" : "none"}
        />
      ))}
      <span>{value ? value.toFixed(1) : "New"}</span>
      <span className="muted">({count})</span>
    </div>
  );
}

export default function ProductCard({ product, onAddToCart, onReview }) {
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    author: "",
    rating: "5",
    comment: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function submitReview(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      await onReview(product.id, reviewForm);
      setReviewForm({ author: "", rating: "5", comment: "" });
      setMessage("Review added.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <article className="product-card">
      <div className="product-media">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.featured && <span className="product-badge">Featured</span>}
      </div>

      <div className="product-body">
        <div className="product-kicker">
          <span>{product.category}</span>
          <span>{product.inventory} left</span>
        </div>

        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="tag-row">
          {product.tags?.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <Rating value={product.averageRating} count={product.reviewCount} />

        <div className="product-footer">
          <div>
            <strong>{formatPrice(product.price)}</strong>
            <span>{product.unit}</span>
          </div>
          <button
            className="primary-button small-button"
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={product.inventory <= 0}
            title="Add to cart"
          >
            <Plus size={17} aria-hidden="true" />
            Add
          </button>
        </div>

        <button className="link-button" type="button" onClick={() => setReviewsOpen((open) => !open)}>
          <MessageSquareText size={16} aria-hidden="true" />
          Reviews
        </button>

        {reviewsOpen && (
          <div className="review-panel">
            <div className="review-list">
              {product.reviews?.slice(0, 3).map((review, index) => (
                <div className="review-item" key={`${review.author}-${review.createdAt}-${index}`}>
                  <strong>{review.author}</strong>
                  <span>{review.rating}/5</span>
                  <p>{review.comment}</p>
                  <small>{formatDate(review.createdAt)}</small>
                </div>
              ))}
            </div>

            <form className="review-form" onSubmit={submitReview}>
              <input
                value={reviewForm.author}
                onChange={(event) => setReviewForm({ ...reviewForm, author: event.target.value })}
                placeholder="Your name"
                required
              />
              <select
                value={reviewForm.rating}
                onChange={(event) => setReviewForm({ ...reviewForm, rating: event.target.value })}
              >
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
              <textarea
                value={reviewForm.comment}
                onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}
                placeholder="Share your experience"
                rows="3"
                required
              />
              <button className="secondary-button" type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Post review"}
              </button>
              {message && <p className="form-message">{message}</p>}
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
