import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { Alert, Badge, Button, Card, EmptyState, ErrorBanner, Spinner } from "../components/ui.jsx";

function StarRating({ value, onChange, name }) {
  return (
    <div role="radiogroup" aria-label={`Rating for ${name}`} className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className="btn btn-secondary"
          style={{
            marginRight: 4,
            fontSize: "1.25rem",
            lineHeight: 1,
            color: n <= value ? "#f59e0b" : "#9ca3af",
          }}
          onClick={() => onChange(n)}
        >
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}

function FeedbackForm({ order, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Please choose a rating from 1 to 5.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api("/feedback", {
        method: "POST",
        body: { order_id: order.id, rating, comment: comment.trim() || null },
      });
      setDone(true);
      onSubmitted?.(order.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title={`Order #${order.id}`} action={<Badge tone="success">delivered</Badge>}>
      {done ? (
        <Alert kind="success">Thanks! Your feedback for order #{order.id} was submitted.</Alert>
      ) : (
        <form onSubmit={submit} noValidate>
          <StarRating value={rating} onChange={setRating} name={`order #${order.id}`} />
          <div className="field">
            <label htmlFor={`comment-${order.id}`}>Comment (optional)</label>
            <textarea
              id={`comment-${order.id}`}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <Alert kind="error">{error}</Alert>
          <Button type="submit" loading={submitting}>
            Submit feedback
          </Button>
        </form>
      )}
    </Card>
  );
}

export default function Feedback() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api("/orders?status=delivered")
      .then((data) => setOrders((data || []).filter((o) => o.status === "delivered")))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="page-head">
        <h1>Rate your orders</h1>
      </div>
      {loading ? (
        <Spinner label="Loading your orders..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="⭐"
          title="No delivered orders yet"
          message="Once an order is delivered you can rate it here."
        />
      ) : (
        <div className="stack">
          {orders.map((o) => (
            <FeedbackForm key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}
