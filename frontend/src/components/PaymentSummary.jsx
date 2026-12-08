import StatusBadge from "./StatusBadge";

const money = (v) => `$${Number(v).toFixed(2)}`;

export default function PaymentSummary({ summary }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">Payments</h3>
        <StatusBadge status={summary.state} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-slate-500">Total</dt>
          <dd className="font-semibold">{money(summary.total)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Paid</dt>
          <dd className="font-semibold">{money(summary.amount_paid)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Balance due</dt>
          <dd className="font-semibold">{money(summary.balance)}</dd>
        </div>
      </dl>
      {summary.payments.length === 0 ? (
        <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No payments recorded yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {summary.payments.map((p) => (
            <li key={p.id} className="flex justify-between py-2">
              <span>
                {p.method}
                {p.reference ? ` · ${p.reference}` : ""}
                <span className="ml-2 text-xs text-slate-500">{new Date(p.paid_at).toLocaleDateString()}</span>
              </span>
              <span className="font-medium">{money(p.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
