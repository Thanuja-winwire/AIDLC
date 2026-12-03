import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { api } from "../api/client.js";
import ExpenseForm from "../components/ExpenseForm.jsx";
import ExpenseTable from "../components/ExpenseTable.jsx";
import { Button, Card, ErrorBanner, Spinner } from "../components/ui.jsx";

export default function TransactionsPage() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [list, cats] = await Promise.all([api.listExpenses(), api.listCategories()]);
      setExpenses(list);
      setCategories(cats);
    } catch (err) {
      setError(err.message || "Could not load your expenses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleSaved(saved) {
    // Show the new expense immediately, without waiting for a refetch.
    setExpenses((prev) => [saved, ...prev.filter((e) => e.id !== saved.id)]);
    setShowForm(false);
  }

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
          <p className="mt-1 text-slate-500">Track what you spend, one expense at a time.</p>
        </div>
        {!showForm && !loading && expenses.length > 0 && addButton}
      </div>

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
      ) : (
        <ExpenseTable expenses={expenses} action={showForm ? null : addButton} />
      )}
    </div>
  );
}
