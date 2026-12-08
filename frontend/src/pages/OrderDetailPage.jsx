import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCancelOrder, useOrder, usePayments } from "../hooks/useOrders";
import StatusBadge from "../components/StatusBadge";
import StatusTimeline from "../components/StatusTimeline";
import PaymentSummary from "../components/PaymentSummary";

const money = (v) => `$${Number(v).toFixed(2)}`;

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, loading, error, reload } = useOrder(id);
  const { data: payments, reload: reloadPayments } = usePayments(id);
  const { cancel, cancelling, error: cancelError } = useCancelOrder(id);
  const [confirming, setConfirming] = useState(false);

  async function handleCancel() {
    const result = await cancel();
    setConfirming(false);
    if (result) {
      await Promise.all([reload(), reloadPayments()]);
    }
  }

  if (loading) {
    return (
      <div role="status" className="flex items-center gap-3 text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
        Loading order…
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-medium">
          {error.status === 404 ? "Order not found." : "We couldn't load this order."}
        </p>
        <p className="mt-1">{error.message}</p>
        <Link to="/orders" className="btn-secondary mt-3">
          Back to my orders
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <Link to="/orders" className="text-sm text-brand-600 hover:underline">
          ← My orders
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Order #{order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Pickup {order.pickup_date} ({order.pickup_window}) · Delivery {order.delivery_date} ({order.delivery_window})
        </p>
      </div>

      <div className="card">
        <h2 className="text-base font-semibold">Items</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between py-2">
              <span>
                {it.service_name} × {Number(it.quantity)}
              </span>
              <span className="font-medium">{money(it.line_total)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-semibold">
          <span>Total</span>
          <span>{money(order.total)}</span>
        </p>
      </div>

      <div className="card">
        <h2 className="mb-4 text-base font-semibold">Status history</h2>
        <StatusTimeline history={order.history} />
      </div>

      <div className="card">
        {payments ? (
          <PaymentSummary summary={payments} />
        ) : (
          <PaymentSummary
            summary={{
              total: order.total,
              amount_paid: order.amount_paid,
              balance: order.balance,
              state: order.payment_state,
              payments: [],
            }}
          />
        )}
      </div>

      {order.status === "Placed" && (
        <div className="card border-red-100">
          <h2 className="text-base font-semibold">Need to cancel?</h2>
          <p className="mt-1 text-sm text-slate-500">You can cancel an order until it has been picked up.</p>
          {cancelError && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {cancelError.message}
            </p>
          )}
          {!confirming ? (
            <button className="btn-danger mt-4" onClick={() => setConfirming(true)}>
              Cancel order
            </button>
          ) : (
            <div className="mt-4 flex gap-2">
              <button className="btn-danger" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? "Cancelling…" : "Yes, cancel order"}
              </button>
              <button className="btn-secondary" onClick={() => setConfirming(false)} disabled={cancelling}>
                Keep order
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
