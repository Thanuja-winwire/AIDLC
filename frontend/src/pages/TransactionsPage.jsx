import { ChevronLeft, ChevronRight, Receipt } from "lucide-react";
import ExpenseTable from "../components/ExpenseTable.jsx";
import Filters from "../components/Filters.jsx";
import { Button, ErrorMessage, Spinner } from "../components/ui.jsx";
import { useExpenseList } from "../hooks/useExpenses.js";

function EmptyState({ filtered, onClear }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <Receipt className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold text-slate-900">
        {filtered ? "No transactions match your filters" : "No transactions yet"}
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        {filtered
          ? "Try a different category or date range."
          : "Expenses you add will show up here."}
      </p>
      {filtered && (
        <Button variant="secondary" className="mt-4" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  const { query, data, loading, error, updateQuery, clearFilters, hasFilters, totalPages } =
    useExpenseList();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
        <p className="mt-1 text-sm text-slate-500">Browse, filter and sort your expenses.</p>
      </div>

      <Filters query={query} onChange={updateQuery} onClear={clearFilters} hasFilters={hasFilters} />
      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <Spinner label="Loading transactions" />
      ) : data.items.length === 0 && !error ? (
        <EmptyState filtered={hasFilters} onClear={clearFilters} />
      ) : (
        <>
          <ExpenseTable items={data.items} />
          <nav className="flex items-center justify-between" aria-label="Pagination">
            <p className="text-sm text-slate-500">
              {data.total} transaction{data.total === 1 ? "" : "s"} · Page {data.page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={data.page <= 1}
                onClick={() => updateQuery({ page: data.page - 1 })}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={data.page >= totalPages}
                onClick={() => updateQuery({ page: data.page + 1 })}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
