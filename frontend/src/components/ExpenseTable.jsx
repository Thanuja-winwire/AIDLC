import { Pencil, Receipt, Trash2 } from "lucide-react";

import { formatAmount, formatDate } from "../utils/format.js";
import { Card, EmptyState } from "./ui.jsx";

const ICON_BTN =
  "rounded-md p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-300";

/**
 * Renders expenses in the order given. Edit/delete behaviour belongs to the
 * parent (US-3); this component only calls the handlers it receives.
 */
export default function ExpenseTable({
  expenses,
  action,
  onEdit,
  onDelete,
  emptyTitle = "No expenses yet",
  emptyDescription = "Add your first expense and it will show up here.",
}) {
  if (!expenses || expenses.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Receipt}
          title={emptyTitle}
          description={emptyDescription}
          action={action}
        />
      </Card>
    );
  }

  const hasActions = Boolean(onEdit || onDelete);

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Date</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Description</th>
              <th scope="col" className="px-4 py-3 text-right">Amount</th>
              {hasActions && (
                <th scope="col" className="px-4 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((e) => {
              const text = e.note ?? e.description ?? "";
              const name = text || e.category;
              return (
                <tr key={e.id} className="transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(e.date)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{text || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                    {formatAmount(e.amount)}
                  </td>
                  {hasActions && (
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {onEdit && (
                        <button
                          type="button"
                          className={ICON_BTN}
                          aria-label={`Edit expense ${name}`}
                          onClick={() => onEdit(e)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className={`${ICON_BTN} hover:bg-red-50 hover:text-red-600`}
                          aria-label={`Delete expense ${name}`}
                          onClick={() => onDelete(e)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
