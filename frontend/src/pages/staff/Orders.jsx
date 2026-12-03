import { useEffect, useMemo, useState } from "react";
import { api } from "../../api.js";
import { Alert, Button, Card, Spinner } from "../../components/ui.jsx";

const emptyRow = () => ({ key: crypto.randomUUID(), service_id: "", quantity: "1" });

const money = (n) => `$${(Number.isFinite(n) ? n : 0).toFixed(2)}`;

// Create-order form only (US-7). Lists and status controls belong to other stories.
export default function Orders() {
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [rows, setRows] = useState([emptyRow()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([api("/api/customers"), api("/api/services")])
      .then(([c, s]) => {
        if (!alive) return;
        setCustomers(Array.isArray(c) ? c : []);
        setServices((Array.isArray(s) ? s : []).filter((x) => x.is_active !== false));
      })
      .catch((e) => alive && setLoadError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const priceOf = (id) => {
    const svc = services.find((s) => String(s.id) === String(id));
    return svc ? Number(svc.price) : 0;
  };

  const lineTotal = (row) => priceOf(row.service_id) * (Number(row.quantity) || 0);
  const total = useMemo(
    () => rows.reduce((sum, r) => sum + lineTotal(r), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, services]
  );

  const updateRow = (key, patch) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const removeRow = (key) =>
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== key) : rs));

  const validItems = rows.filter((r) => r.service_id && Number(r.quantity) > 0);
  const canSubmit = Boolean(customerId) && validItems.length > 0 && !submitting;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setCreated(null);
    setSubmitting(true);
    try {
      const order = await api("/api/orders", {
        method: "POST",
        body: {
          customer_id: Number(customerId),
          items: validItems.map((r) => ({
            service_id: Number(r.service_id),
            quantity: Number(r.quantity),
          })),
        },
      });
      setCreated(order);
      setCustomerId("");
      setRows([emptyRow()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner label="Loading customers and services…" />;

  return (
    <>
      <h1>Create order</h1>
      <p className="muted">Create a priced order on behalf of a customer.</p>

      {loadError && <Alert>{loadError}</Alert>}
      {created && (
        <Alert kind="success">
          Order #{created.id} created — total {money(Number(created.total))}.
        </Alert>
      )}

      <Card>
        {!loadError && services.length === 0 ? (
          <div className="empty">
            <div className="empty-icon" aria-hidden="true">🧺</div>
            <strong>No active services</strong>
            <p>Add an active service before creating orders.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="customer">Customer</label>
              <select
                id="customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Select a customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <h2>Items</h2>
            {rows.map((row, i) => (
              <div className="item-row" key={row.key}>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor={`service-${i}`}>Service</label>
                  <select
                    id={`service-${i}`}
                    value={row.service_id}
                    onChange={(e) => updateRow(row.key, { service_id: e.target.value })}
                  >
                    <option value="">Select a service…</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {money(Number(s.price))}/{s.unit}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor={`qty-${i}`}>Quantity</label>
                  <input
                    id={`qty-${i}`}
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={row.quantity}
                    onChange={(e) => updateRow(row.key, { quantity: e.target.value })}
                  />
                </div>
                <div className="line-total" aria-label={`Line total ${i + 1}`}>
                  {money(lineTotal(row))}
                </div>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeRow(row.key)}
                  disabled={rows.length === 1}
                  aria-label={`Remove item ${i + 1}`}
                >
                  ✕
                </Button>
              </div>
            ))}

            <div style={{ marginTop: 12 }}>
              <Button type="button" variant="secondary" onClick={() => setRows((rs) => [...rs, emptyRow()])}>
                + Add item
              </Button>
            </div>

            {error && (
              <div style={{ marginTop: 16 }}>
                <Alert>{error}</Alert>
              </div>
            )}

            <div className="total-bar">
              <div>
                <div className="muted">Order total</div>
                <div className="total-amount" data-testid="order-total">{money(total)}</div>
              </div>
              <div className="actions">
                <Button type="submit" disabled={!canSubmit}>
                  {submitting ? "Creating…" : "Create order"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </Card>
    </>
  );
}
