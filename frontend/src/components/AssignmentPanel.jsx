import { useState } from "react";
import { useAssignPartner, usePartners } from "../hooks/useAssignments";

const KINDS = [
  { kind: "pickup", label: "Pickup" },
  { kind: "delivery", label: "Delivery" },
];

const selectClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:bg-slate-100";

function TaskRow({ orderId, kind, label, task, partners, disabled }) {
  const [partnerId, setPartnerId] = useState(task?.partner_id ? String(task.partner_id) : "");
  const [saved, setSaved] = useState(null);
  const assign = useAssignPartner(orderId);
  const completed = Boolean(task?.is_completed);
  const current = saved ?? task?.partner_name ?? null;

  function submit(e) {
    e.preventDefault();
    if (!partnerId) return;
    assign.mutate(
      { kind, partnerId: Number(partnerId) },
      { onSuccess: (data) => setSaved(data.partner_name) },
    );
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{label}</h3>
        {completed ? (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            Completed
          </span>
        ) : (
          <span className="text-xs text-slate-500">{current ? `Assigned to ${current}` : "Unassigned"}</span>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <select
          aria-label={`${label} partner`}
          className={selectClass}
          value={partnerId}
          disabled={disabled || completed || assign.isPending}
          onChange={(e) => setPartnerId(e.target.value)}
        >
          <option value="">Select a partner…</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={disabled || completed || assign.isPending || !partnerId}
          className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {assign.isPending ? "Saving…" : current ? "Reassign" : "Assign"}
        </button>
      </div>
      {assign.isError && (
        <p role="alert" className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {assign.error.message}
        </p>
      )}
      {assign.isSuccess && !assign.isPending && (
        <p role="status" className="mt-2 text-sm text-emerald-700">
          {label} partner saved.
        </p>
      )}
    </form>
  );
}

/** `tasks` is the order's delivery_tasks list, each with kind, partner_id, partner_name, is_completed. */
export default function AssignmentPanel({ orderId, tasks = [], disabled = false }) {
  const partners = usePartners();
  const byKind = Object.fromEntries(tasks.map((t) => [t.kind, t]));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="assign-title">
      <h2 id="assign-title" className="text-lg font-semibold text-slate-900">
        Delivery partners
      </h2>
      <p className="mt-1 text-sm text-slate-500">Assign or change who handles pickup and delivery.</p>

      {disabled && (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
          {"Partners cannot be assigned on a cancelled order."}
        </p>
      )}
      {partners.isLoading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500" role="status">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" aria-hidden="true" />
          Loading partners…
        </div>
      )}
      {partners.isError && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {"Could not load delivery partners. "}
          {partners.error.message}
        </p>
      )}
      {partners.isSuccess && partners.data.length === 0 && (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">
          No active delivery partners yet. An admin can add one under Users.
        </p>
      )}
      {partners.isSuccess && partners.data.length > 0 && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {KINDS.map(({ kind, label }) => (
            <TaskRow
              key={kind}
              orderId={orderId}
              kind={kind}
              label={label}
              task={byKind[kind]}
              partners={partners.data}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </section>
  );
}
