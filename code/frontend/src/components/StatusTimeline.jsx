import { Check, XCircle } from 'lucide-react';
import { STATUS_FLOW, STATUS_LABELS } from '../lib/format';
import { cx } from './ui';

export default function StatusTimeline({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
        <XCircle className="h-5 w-5" />
        <span className="font-medium">This request was cancelled.</span>
      </div>
    );
  }
  const current = STATUS_FLOW.indexOf(status);
  return (
    <ol className="flex items-center" aria-label="Request progress">
      {STATUS_FLOW.map((step, i) => {
        const done = i < current || status === 'COMPLETED';
        const active = i === current && status !== 'COMPLETED';
        return (
          <li key={step} className={cx('flex items-center', i < STATUS_FLOW.length - 1 && 'flex-1')}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cx(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition',
                  done && 'border-brand-600 bg-brand-600 text-white',
                  active && 'border-brand-600 bg-white text-brand-600 ring-4 ring-brand-100',
                  !done && !active && 'border-slate-300 bg-white text-slate-400',
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={cx('hidden text-xs sm:block', active ? 'font-semibold text-slate-900' : 'text-slate-500')}>
                {STATUS_LABELS[step]}
              </span>
            </div>
            {i < STATUS_FLOW.length - 1 && <div className={cx('mx-2 mb-5 h-0.5 flex-1 sm:mb-6', done ? 'bg-brand-600' : 'bg-slate-200')} />}
          </li>
        );
      })}
    </ol>
  );
}
