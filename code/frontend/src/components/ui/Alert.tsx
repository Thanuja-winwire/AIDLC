import type { ReactNode } from 'react';

type Tone = 'error' | 'warning' | 'success' | 'info';

const tones: Record<Tone, { box: string; icon: string }> = {
  error: { box: 'border-rose-200 bg-rose-50 text-rose-800', icon: '!' },
  warning: { box: 'border-amber-200 bg-amber-50 text-amber-900', icon: '!' },
  success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-800', icon: '✓' },
  info: { box: 'border-brand-200 bg-brand-50 text-brand-900', icon: 'i' },
};

export function Alert({ tone = 'info', title, children }: { tone?: Tone; title?: string; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex animate-fade-in gap-3 rounded-lg border p-3.5 text-sm ${tones[tone].box}`}
    >
      <span
        aria-hidden="true"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold"
      >
        {tones[tone].icon}
      </span>
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}
