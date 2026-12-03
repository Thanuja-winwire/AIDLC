import React from "react";

export function Button({ variant = "primary", children, ...props }) {
  return (
    <button className={`btn btn-${variant}`} {...props}>
      {children}
    </button>
  );
}

export function Card({ flush = false, children }) {
  return <div className={`card${flush ? " flush" : ""}`}>{children}</div>;
}

export function Badge({ tone = "success", children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Spinner() {
  return (
    <div className="spinner-wrap" role="status" aria-label="Loading">
      <div className="spinner" />
    </div>
  );
}

export function EmptyState({ icon = "📭", title, message }) {
  return (
    <div className="empty">
      <div className="icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  return (
    <div className="error-banner" role="alert">
      <span aria-hidden="true">⚠️</span>
      <div>{message}</div>
    </div>
  );
}

export function Table({ columns, rows, rowKey }) {
  return (
    <table className="table">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key}>{c.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[rowKey]}>
            {columns.map((c) => (
              <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
