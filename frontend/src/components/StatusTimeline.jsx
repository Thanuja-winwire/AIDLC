export default function StatusTimeline({ history }) {
  if (!history || history.length === 0) {
    return <p className="text-sm text-slate-500">No status updates yet.</p>;
  }
  return (
    <ol className="relative ml-2 space-y-5 border-l-2 border-slate-200">
      {history.map((h, i) => (
        <li key={`${h.status}-${i}`} className="ml-5">
          <span
            className={`absolute -left-[7px] mt-1 h-3 w-3 rounded-full ring-4 ring-white ${
              i === history.length - 1 ? "bg-brand-600" : "bg-slate-300"
            }`}
          />
          <p className="text-sm font-semibold text-slate-900">{h.status}</p>
          <p className="text-xs text-slate-500">{new Date(h.changed_at).toLocaleString()}</p>
          {h.note && <p className="mt-0.5 text-sm text-slate-600">{h.note}</p>}
        </li>
      ))}
    </ol>
  );
}
