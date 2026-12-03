import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { api } from "../api/client.js";
import { formatCurrency, formatMonth } from "../utils/format.js";
import { Card, EmptyState, ErrorBanner, Spinner } from "./ui.jsx";

function BarTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-900/10">
      <p className="font-semibold text-slate-900">{row.label}</p>
      <p className="text-slate-600">{formatCurrency(row.total)}</p>
    </div>
  );
}

export default function MonthlyBarChart({ refreshKey = 0 }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    api
      .getMonthlyTotals()
      .then((data) => !cancelled && setRows(data.map((r) => ({ ...r, label: formatMonth(r.month) }))))
      .catch((err) => !cancelled && setError(err.message || "Could not load the monthly chart."));
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-slate-900">Monthly spending</h2>
      <p className="mt-1 text-sm text-slate-500">Your total spending, month by month.</p>
      <div className="mt-4">
        <ErrorBanner message={error} />
        {!error && rows === null && <Spinner label="Loading chart" />}
        {!error && rows !== null && rows.length === 0 && (
          <EmptyState
            icon={BarChart3}
            title="No monthly data yet"
            description="Once you log expenses, each month's total will appear here."
          />
        )}
        {!error && rows !== null && rows.length > 0 && (
          <>
            <div className="h-64 w-full" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `$${v}`} width={56} />
                  <Tooltip content={<BarTooltip />} cursor={{ fill: "#eef2ff" }} />
                  <Bar dataKey="total" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="sr-only" aria-label="Monthly totals">
              {rows.map((row) => (
                <li key={row.month}>
                  {row.label}: {formatCurrency(row.total)}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Card>
  );
}
