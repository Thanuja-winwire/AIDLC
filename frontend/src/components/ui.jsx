import React from "react";

export function Button({ variant = "primary", className = "", ...props }) {
  return <button className={`btn btn-${variant} ${className}`} {...props} />;
}

export function Card({ children, className = "" }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function Badge({ tone = "default", children }) {
  const cls = tone === "default" ? "badge" : `badge badge-${tone}`;
  return <span className={cls}>{children}</span>;
}

export function Spinner({ label = "Loading..." }) {
  return (
    <div className="center" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ icon = "🧺", title, message }) {
  return (
    <div className="center">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function Table({ children }) {
  return (
    <div className="table-wrap">
      <table className="table">{children}</table>
    </div>
  );
}
