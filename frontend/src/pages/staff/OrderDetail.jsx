import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../api.js";
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Spinner } from "../../components/ui.jsx";

const FLOW = ["placed", "picked_up", "processing", "ready", "out_for_delivery", "delivered"];
const LABELS = {
  placed: "Placed",
  picked_up: "Picked Up",
  processing: "Processing",
  ready: "Ready",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const TONES = { delivered: "success", cancelled: "danger", placed: "info" };

// Valid next statuses, mirroring the backend rules (forward only, cancel before processing).
export function nextStatuses(current) {
  const i = FLOW.indexOf(current);
  if (i === -1) return [];
  const next = i + 1 < FLOW.length ? [FLOW[i + 1]] : [];
  if (current === "placed" || current === "picked_up") next.push("cancelled");
  return next;
}

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const o = await api(`/orders/${id}`);
      setOrder(o);
      setTarget(nextStatuses(o.status)[0] || "");
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const o = await api(`/orders/${id}/status`, { method: "POST", body: { status: target, note: note || null } });
      setOrder(o);
      setTarget(nextStatuses(o.status)[0] || "");
      setNote("");
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (!order) return <ErrorBanner message={error || "Order not found"} />;

  const options = nextStatuses(order.status);

  return (
    <>
      <div className="row spread">
        <h1>Order #{order.id}</h1>
        <Badge tone={TONES[order.status]}>{LABELS[order.status]}</Badge>
      </div>
      <p className="muted">Customer: {order.customer_name} · Total: {order.total.toFixed(2)}</p>
      <ErrorBanner message={error} />

      <Card>
        <h2>Update status</h2>
        {options.length === 0 ? (
          <EmptyState title="No further changes" text={`This order is ${LABELS[order.status]} and can't be changed.`} />
        ) : (
          <form className="row" onSubmit={submit}>
            <Field label="New status" id="status">
              <select id="status" value={target} onChange={(e) => setTarget(e.target.value)}>
                {options.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
              </select>
            </Field>
            <Field label="Note (optional)" id="note">
              <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <Button type="submit" loading={saving} variant={target === "cancelled" ? "danger" : "primary"}>
              Apply
            </Button>
          </form>
        )}
      </Card>

      <Card>
        <h2>History</h2>
        {order.history.length === 0 ? (
          <EmptyState title="No history yet" text="Status changes will appear here." />
        ) : (
          <ul className="timeline" aria-label="Status history">
            {order.history.map((h, i) => (
              <li key={i}>
                <strong>{LABELS[h.status] || h.status}</strong>
                <div className="muted">
                  {h.changed_by_name || "System"} · {new Date(h.changed_at).toLocaleString()}
                </div>
                {h.note && <div>{h.note}</div>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
