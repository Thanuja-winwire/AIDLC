import React from "react";

export function Button({ variant = "primary", loading = false, className = "", children, ...rest }) {
  return (
    <button
      className={`btn btn-${variant} ${className}`.trim()}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading && <span className="spinner spinner-sm" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Field({ label, id, htmlFor, hint, error, children }) {
  const target = id || htmlFor;
  return (
    <div className="field">
      <label htmlFor={target}>{label}</label>
      {children}
      {hint && <small>{hint}</small>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${kind}`} role={kind === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Spinner({ label }) {
  return (
    <div className="center-block" role="status">
      <span className="spinner" aria-hidden="true" />
      {label && <span className="muted">{label}</span>}
    </div>
  );
}

export function Card({ title, action, children }) {
  return (
    <section className="card">
      {(title || action) && (
        <header className="card-header">
          <h2>{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="state empty">
      <div className="empty-icon" aria-hidden="true">
        ☐
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
