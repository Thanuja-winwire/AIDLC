const money = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

function formatDate(value) {
  const [y, m, d] = String(value).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ExpenseTable({ items }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3">Date</th>
            <th scope="col" className="px-4 py-3">Category</th>
            <th scope="col" className="hidden px-4 py-3 sm:table-cell">Description</th>
            <th scope="col" className="px-4 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((e) => (
            <tr key={e.id} className="transition hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatDate(e.date)}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                  {e.category}
                </span>
              </td>
              <td className="hidden max-w-xs truncate px-4 py-3 text-slate-500 sm:table-cell">
                {e.description || "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                {money.format(Number(e.amount))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
