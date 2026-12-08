const KIND_LABEL = { pickup: "Pickup", delivery: "Delivery" };

/** One assigned task: who/where/when, plus a Mark completed action while it is open. */
export default function TaskCard({ task, onComplete, pending = false, error = null }) {
  const done = task.is_completed;
  const slot = [task.slot_date, task.slot_window].filter(Boolean).join(" · ");

  return (
    <li
      data-testid={`task-card-${task.id}`}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200">
            {KIND_LABEL[task.kind] ?? task.kind}
          </span>
          <span className="text-sm font-semibold text-slate-900">Order #{task.order_id}</span>
        </div>
        {done ? (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            Completed
          </span>
        ) : (
          <span className="text-xs text-slate-500">Status: {task.order_status}</span>
        )}
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Customer</dt>
          <dd className="mt-0.5 text-slate-900">{task.customer_name}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Phone</dt>
          <dd className="mt-0.5 text-slate-900">{task.customer_phone || "Not provided"}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Address</dt>
          <dd className="mt-0.5 text-slate-900">{task.customer_address || "Not provided"}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Slot</dt>
          <dd className="mt-0.5 text-slate-900">{slot || "Not scheduled"}</dd>
        </div>
      </dl>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!done && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            data-testid={`task-complete-button-${task.id}`}
            onClick={() => onComplete(task.id)}
            disabled={pending}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Saving…" : "Mark completed"}
          </button>
        </div>
      )}
    </li>
  );
}
