import { AlertCircle, ClipboardList, IndianRupee, Star } from "lucide-react";
import StatCard from "../components/StatCard";
import { useDashboard } from "../hooks/useDashboard";

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard();

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Orders, revenue and customer ratings at a glance.</p>

      {isLoading && (
        <div role="status" aria-label="Loading dashboard" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Could not load the dashboard</p>
            <p className="text-sm">{error?.message}</p>
            <button
              onClick={() => refetch()}
              className="mt-2 rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total orders" value={data.total_orders} icon={ClipboardList} tone="indigo" />
            <StatCard
              label="Revenue collected"
              value={data.revenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              icon={IndianRupee}
              tone="emerald"
            />
            <StatCard
              label="Average rating"
              value={data.average_rating === null ? "—" : data.average_rating.toFixed(2)}
              icon={Star}
              tone="amber"
              hint={
                data.feedback_count === 0
                  ? "No feedback yet"
                  : `${data.feedback_count} rating${data.feedback_count === 1 ? "" : "s"}`
              }
            />
          </div>

          <h2 className="mt-10 text-lg font-semibold">Orders by status</h2>
          {data.total_orders === 0 && (
            <p className="mt-2 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No orders yet. Counts will appear here once orders are placed.
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Object.entries(data.order_counts).map(([status, count]) => (
              <StatCard key={status} label={status} value={count} tone="slate" />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
