import { Check } from 'lucide-react';

const STEPS = ['SUBMITTED', 'ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'];
const LABELS = { SUBMITTED: 'Submitted', ASSIGNED: 'Assigned', SCHEDULED: 'Scheduled', IN_PROGRESS: 'In progress', COMPLETED: 'Completed' };

export default function StatusTimeline({ status }) {
  if (status === 'CANCELLED') {
    return <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">This request was cancelled.</div>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-center" aria-label="Request progress">
      {STEPS.map((s, i) => {
        const done = i < current || status === 'COMPLETED';
        const active = i === current && status !== 'COMPLETED';
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                  done ? 'bg-emerald-500 text-white' : active ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {done ? <Check size={16} /> : i + 1}
              </span>
              <span className={`hidden text-xs sm:block ${active ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{LABELS[s]}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`mx-2 h-0.5 flex-1 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
          </li>
        );
      })}
    </ol>
  );
}
