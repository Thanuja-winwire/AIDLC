import { Link } from "react-router-dom";
import { useOrders } from "../hooks/useOrders";
import StatusBadge from "../components/StatusBadge";

const money = (v) => `$${Number(v).toFixed(2)}`;

export default function OrdersPage() {
  const { data: orders, loading, error, reload } = useOrders();

  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight">My orders</h1>
      <p className="mt-1 text-sm text-slate-500">Track your laundry from pickup to delivery.</p>

      <div className="mt-6">
        {loading && (
          <div role="status" className="flex items-center gap-3 text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
            Loading your orders…
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-medium">We couldn't load your orders.</p>
            <p className="mt-1">{error.message}</p>
            <button className="btn-secondary mt-3" onClick={reload}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="card py-12 text-center">
            <div className="text-4xl" aria-hidden="true">🧺</div>
            <p className="mt-3 font-semibold">No orders yet</p>
            <p className="mt-1 text-sm text-slate-500">Once you place an order, you'll be able to follow it here.</p>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  to={`/orders/${o.id}`}
                  className="card flex items-center justify-between transition hover:border-brand-500 hover:shadow-md"
                >
                  <div>
                    <p className="font-semibold">Order #{o.id}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Pickup {o.pickup_date} · Delivery {o.delivery_date}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="font-semibold">{money(o.total)}</span>
                    <div className="flex gap-1.5">
                      <StatusBadge status={o.status} />
                      <StatusBadge status={o.payment_state} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
