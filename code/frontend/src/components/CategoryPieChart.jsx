import { useEffect, useState } from "react";
import { PieChart as PieIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { api } from "../api/client.js";
import { formatCurrency } from "../utils/format.js";
import { Card, EmptyState, ErrorBanner, Spinner } from "./ui.jsx";

export const CATEGORY_COLORS = [
  "#4f46e5",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
];

function SliceTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-900/10">
      <p className="font-semibold text-slate-900">{row.category}</p>
      <p className="text-slate-600">
        {formatCurrency(row.total)} · {row.percentage}%
      </p>
    </div>
  );
}

export default function CategoryPieChart({ refreshKey = 0, month }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    api
      .getCategoryTotals(month)
      .then((data) => !cancelled && setRows(data))
      .catch((err) => !cancelled && setError(err.message || "Could not load the category chart."));
    return () => {
      cancelled = true;
    };
  }, [refreshKey, month]);

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-slate-900">Spending by category</h2>
      <p className="mt-1 text-sm text-slate-500">How your spending is split across categories.</p>
      <div className="mt-4">
        <ErrorBanner message={error} />
        {!error && rows === null && <Spinner label="Loading chart" />}
        {!error && rows !== null && rows.length === 0 && (
          <EmptyState
            icon={PieIcon}
            title="No spending yet"
            description="Add an expense and your category breakdown will show up here."
          />
        )}
        {!error && rows !== null && rows.length > 0 && (
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="h-56 w-full sm:w-1/2" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={rows} dataKey="total" nameKey="category" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {rows.map((row, i) => (
                      <Cell key={row.category} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<SliceTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2 sm:w-1/2" aria-label="Category legend">
              {rows.map((row, i) => (
                <li key={row.category} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }}
                      aria-hidden="true"
                    />
                    {row.category}
                  </span>
                  <span className="text-slate-500">
                    {formatCurrency(row.total)} · {row.percentage}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
