import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency, formatTransactionDate } from "../utils/transactions.js";

const BADGE =
  "inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700";
const ICON_BTN =
  "rounded-md p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-300";

/**
 * Renders expenses in the order given. Edit/delete behaviour belongs to the
 * parent (US-2/US-3); this component only calls the handlers it receives.
 */
export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Description</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
            <th className="px-4 py-3 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {expenses.map((e) => (
            <tr key={e.id} className="transition hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                {formatTransactionDate(e.date)}
              </td>
              <td className="px-4 py-3">
                <span className={BADGE}>{e.category}</span>
              </td>
              <td className="px-4 py-3 text-slate-700">{e.description || "—"}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">
                {formatCurrency(e.amount)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <button
                  type="button"
                  className={ICON_BTN}
                  aria-label={`Edit expense ${e.description || e.category}`}
                  onClick={() => onEdit?.(e)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${ICON_BTN} hover:bg-red-50 hover:text-red-600`}
                  aria-label={`Delete expense ${e.description || e.category}`}
                  onClick={() => onDelete?.(e)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
