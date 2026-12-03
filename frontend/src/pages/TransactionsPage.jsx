import { AlertCircle, Loader2, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { listCategories, listExpenses } from "../api/transactions.js";
import ExpenseTable from "../components/ExpenseTable.jsx";
import { monthOptions } from "../utils/transactions.js";

const SELECT =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function FilterSelect({ id, label, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-slate-600">
        {label}
      </label>
      <select id={id} className={SELECT} {...props} />
    </div>
  );
}

export default function TransactionsPage({ onEdit, onDelete }) {
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    listCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listExpenses({ category, month })
      .then((data) => !cancelled && setExpenses(data))
      .catch(
        () =>
          !cancelled &&
          setError("Could not load your transactions. Please try again.")
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category, month]);

  const filtered = Boolean(category || month);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="mt-1 text-sm text-slate-500">Your expenses, newest first.</p>
      </div>

      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <FilterSelect
          id="category-filter"
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          id="month-filter"
          label="Month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option value="">All months</option>
          {monthOptions().map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </FilterSelect>
        {filtered && (
          <button
            type="button"
            className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            onClick={() => {
              setCategory("");
              setMonth("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-16 text-slate-500"
          >
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span className="text-sm">Loading transactions…</span>
          </div>
        ) : error ? null : expenses.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
              <ReceiptText className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {filtered ? "No matching transactions" : "No transactions yet"}
            </h3>
            <p className="max-w-sm text-sm text-slate-500">
              {filtered
                ? "Try a different category or month."
                : "Expenses you add will show up here."}
            </p>
          </div>
        ) : (
          <ExpenseTable expenses={expenses} onEdit={onEdit} onDelete={onDelete} />
        )}
      </div>
    </section>
  );
}
