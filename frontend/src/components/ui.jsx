import React from "react";

export function Button({ variant = "primary", loading = false, disabled = false, children, ...rest }) {
  const cls = variant === "primary" ? "btn" : `btn ${variant}`;
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading ? "Working…" : children}
    </button>
  );
}

export const Card = ({ children, ...rest }) => (
  <section className="card" {...rest}>{children}</section>
);

export const Badge = ({ tone = "neutral", children }) => (
  <span className={`badge ${tone}`}>{children}</span>
);

export const Spinner = () => <div className="spinner" role="status" aria-label="Loading" />;

export const EmptyState = ({ title, text }) => (
  <div className="empty">
    <strong>{title}</strong>
    {text}
  </div>
);

export const ErrorBanner = ({ message }) =>
  message ? <div className="error-banner" role="alert">{message}</div> : null;

export const Field = ({ label, id, children }) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);
