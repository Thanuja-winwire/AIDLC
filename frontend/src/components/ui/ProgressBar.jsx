export default function ProgressBar({ percent = 0, label = "Course progress" }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const done = value === 100;
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${done ? "bg-emerald-500" : "bg-brand-600"}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="w-10 text-right text-sm font-medium tabular-nums text-slate-700">{value}%</span>
    </div>
  );
}
