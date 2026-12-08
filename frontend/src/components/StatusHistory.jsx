export default function StatusHistory({ history = [] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="history-title">
      <h2 id="history-title" className="text-lg font-semibold text-slate-900">
        Status history
      </h2>
      {history.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No status changes recorded yet.</p>
      ) : (
        <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
          {history.map((h) => (
            <li key={h.id} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-brand-600 ring-4 ring-white" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">{h.status}</p>
              <p className="text-xs text-slate-500">
                {new Date(h.changed_at).toLocaleString()}
                {h.changed_by ? ` · by staff #${h.changed_by}` : ""}
              </p>
              {h.note && <p className="mt-1 text-sm text-slate-700">{h.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
