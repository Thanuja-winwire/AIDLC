import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { Badge, Card, EmptyState, ErrorBanner, Spinner, Table } from "./ui.jsx";

const STATE = {
  unpaid: { label: "Unpaid", tone: "danger" },
  partial: { label: "Partially Paid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
};

const money = (n) => `₹${Number(n || 0).toFixed(2)}`;

export default function PaymentSection({ orderId }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSummary(await api(`/orders/${orderId}/payment-summary`));
    } catch (e) {
      setError(e.message || "Could not load payments");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner label="Loading payments…" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  const state = STATE[summary.payment_state] || STATE.unpaid;
  return (
    <Card title="Payments" action={<Badge tone={state.tone}>{state.label}</Badge>}>
      <div className="payment-totals">
        <div>
          <span className="muted">Total</span>
          <strong data-testid="pay-total">{money(summary.total)}</strong>
        </div>
        <div>
          <span className="muted">Paid</span>
          <strong data-testid="pay-paid">{money(summary.paid_amount)}</strong>
        </div>
        <div>
          <span className="muted">Balance</span>
          <strong data-testid="pay-balance">{money(summary.balance)}</strong>
        </div>
      </div>
      {summary.payments.length === 0 ? (
        <EmptyState icon="💳" title="No payments yet" message="Payments will appear here once recorded." />
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Method</th>
              <th>Reference</th>
              <th className="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {summary.payments.map((p) => (
              <tr key={p.id}>
                <td>{p.paid_at ? p.paid_at.slice(0, 10) : "—"}</td>
                <td>{p.method}</td>
                <td>{p.reference || "—"}</td>
                <td className="right">{money(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
