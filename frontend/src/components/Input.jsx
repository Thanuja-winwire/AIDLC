import { useId } from "react";

/** Labelled text input, or a select when `options` is given. */
export default function Input({ label, hint, error, options, className = "", ...props }) {
  const id = useId();
  const base =
    "block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-100";
  const state = error
    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
    : "border-slate-300 hover:border-slate-400 focus:border-brand-500 focus:ring-brand-100";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {options ? (
        <select id={id} className={`${base} ${state}`} aria-invalid={Boolean(error)} {...props}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} className={`${base} ${state}`} aria-invalid={Boolean(error)} {...props} />
      )}
      {error ? (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
