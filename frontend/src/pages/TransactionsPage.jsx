import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { api } from "../api/client.js";
import ExpenseForm from "../components/ExpenseForm.jsx";
import ExpenseTable from "../components/ExpenseTable.jsx";
import { Button, Card, ErrorBanner, Select, Spinner } from "../components/ui.jsx";
import { monthOptions } from "../utils/format.js";

export default function TransactionsPage({ onEdit, onDelete }) {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve(api.listCategories())
      .then((cats) => !cancelled && setCategories(cats))
      .catch(() => !cancelled && setCategories([]));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .listExpenses({ category, month })
      .then((list) => {
        if (!cancelled) setExpenses(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load your expenses.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, month]);

  function handleSaved(saved) {
    // Show the new expense immediately, without waiting for a refetch.
    setExpenses((prev) => [saved, ...prev.filter((e) => e.id !== saved.id)]);
    setShowForm(false);
  }

  const filtered = Boolean(category || month);

  const addButton = (
    <Button onClick={() => setShowForm(true)}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      Add expense
    </Button>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Transactions</h1>
          <p className="mt-1 text-slate-500">Your expenses, newest first.</p>
        </div>
        {!showForm && !loading && expenses.length > 0 && addButton}
      </div>

      <Card className="flex flex-wrap items-end gap-4 p-4">
        <Select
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
        </Select>
        <Select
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
        </Select>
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
      </Card>

      <ErrorBanner message={error} />

      {showForm && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">New expense</h2>
          <ExpenseForm
            categories={categories}
            onSaved={handleSaved}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {loading ? (
        <Spinner label="Loading expenses" />
      ) : error ? null : (
        <ExpenseTable
          expenses={expenses}
          onEdit={onEdit}
          onDelete={onDelete}
          action={showForm || filtered ? null : addButton}
          emptyTitle={filtered ? "No matching transactions" : "No expenses yet"}
          emptyDescription={
            filtered
              ? "Try a different category or month."
              : "Add your first expense and it will show up here."
          }
        />
      )}
    </div>
  );
}
