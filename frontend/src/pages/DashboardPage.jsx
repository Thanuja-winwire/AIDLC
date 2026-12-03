import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Receipt } from "lucide-react";

import { api } from "../api/client.js";
import CategoryPieChart from "../components/CategoryPieChart.jsx";
import ExpenseTable from "../components/ExpenseTable.jsx";
import MonthlyBarChart from "../components/MonthlyBarChart.jsx";
import SummaryCards from "../components/SummaryCards.jsx";
import { Card, EmptyState, ErrorBanner, Spinner } from "../components/ui.jsx";
import { formatCurrency, formatMonth } from "../utils/format.js";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [months, setMonths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Bumping this key makes the charts and page data refetch. It changes whenever
  // the user returns to the tab, so expenses changed elsewhere show up.
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setRefreshKey((k) => k + 1);
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const load = useCallback(async (isActive) => {
    try {
      const [s, m] = await Promise.all([api.summary(), api.monthly()]);
      if (!isActive()) return;
      setSummary(s);
      setMonths(m);
      setError("");
    } catch (err) {
      if (isActive()) setError(err.message || "Could not load your dashboard.");
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    load(() => active);
    return () => {
      active = false;
    };
  }, [load, refreshKey]);

  const isEmpty = summary && summary.recent.length === 0 && months.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-500">Where your money has gone so far.</p>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <Spinner label="Loading dashboard" />
      ) : isEmpty ? (
        <Card>
          <EmptyState
            icon={Receipt}
            title="No expenses yet"
            description="Add your first expense to see your totals and monthly summary here."
            action={
              <Link
                to="/transactions"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add your first expense
              </Link>
            }
          />
        </Card>
      ) : summary ? (
        <>
          <SummaryCards
            totalAllTime={summary.total_all_time}
            totalThisMonth={summary.total_this_month}
          />

          <section aria-label="Spending charts" className="grid gap-6 lg:grid-cols-2">
            <CategoryPieChart refreshKey={refreshKey} />
            <MonthlyBarChart refreshKey={refreshKey} />
          </section>

          <section aria-labelledby="monthly-heading" className="space-y-3">
            <h2 id="monthly-heading" className="text-lg font-semibold text-slate-900">
              Monthly summary
            </h2>
            <Card>
              <ul className="divide-y divide-slate-100">
                {months.map((m) => (
                  <li key={m.month} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span className="text-slate-600">{formatMonth(m.month)}</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {formatCurrency(m.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section aria-labelledby="recent-heading" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 id="recent-heading" className="text-lg font-semibold text-slate-900">
                Recent transactions
              </h2>
              <Link
                to="/transactions"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all
              </Link>
            </div>
            <ExpenseTable expenses={summary.recent} />
          </section>
        </>
      ) : (
        <section aria-label="Spending charts" className="grid gap-6 lg:grid-cols-2">
          <CategoryPieChart refreshKey={refreshKey} />
          <MonthlyBarChart refreshKey={refreshKey} />
        </section>
      )}
    </div>
  );
}
