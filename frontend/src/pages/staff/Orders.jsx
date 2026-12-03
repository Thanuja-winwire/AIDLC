import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { Badge, Card, EmptyState, ErrorBanner, Spinner, Table } from "../../components/ui.jsx";

export const STATUSES = [
  "pending",
  "picked_up",
  "processing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const label = (s) => (s || "").replace(/_/g, " ");

const STATUS_TONE = {
  delivered: "success",
  cancelled: "error",
  processing: "info",
  out_for_delivery: "info",
  ready: "warning",
};

const PAYMENT_TONE = { paid: "success", unpaid: "warning", pending: "warning" };

export default function Orders() {
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    api(`/orders${qs}`)
      .then((data) => setOrders(data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="page-head">
        <h1>All orders</h1>
        <label>
          <span className="sr-only">Filter by status</span>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <Spinner label="Loading orders..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          message={status ? "No orders match this status." : "Orders will appear here once placed."}
        />
      ) : (
        <Card>
          <Table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Partner</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customer_name}</td>
                  <td>
                    <Badge tone={STATUS_TONE[o.status] || "default"}>{label(o.status)}</Badge>
                  </td>
                  <td>
                    <Badge tone={PAYMENT_TONE[o.payment_state] || "default"}>
                      {label(o.payment_state)}
                    </Badge>
                  </td>
                  <td>{o.assigned_partner_name || "Unassigned"}</td>
                  <td>{Number(o.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
