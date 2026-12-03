import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Card, Spinner } from "../components/ui.jsx";

function Stars({ rating }) {
  return (
    <span className="stars" aria-label={`${rating} out of 5`}>
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

export default function Feedback() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/feedback")
      .then((data) => active && setRows(data))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1>Customer feedback</h1>
      <p className="subtitle">Ratings and comments left by customers on their orders.</p>
      {error && (
        <div className="error-banner" role="alert">
          <span aria-hidden="true">⚠️</span>
          <div>{error}</div>
        </div>
      )}
      {!error && rows === null && <Spinner />}
      {rows !== null && (
        <Card flush>
          {rows.length === 0 ? (
            <div className="empty">
              <div className="icon" aria-hidden="true">💬</div>
              <h2>No feedback yet</h2>
              <p>Ratings and comments will appear here once customers submit them.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><Stars rating={r.rating} /></td>
                    <td>{r.comment || <span className="muted">No comment</span>}</td>
                    <td>#{r.order_id}</td>
                    <td>{r.customer_name}</td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </>
  );
}
