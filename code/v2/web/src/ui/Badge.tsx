import type { ReactNode } from 'react';
import { LEVEL_LABELS, STATUS_LABELS, type Level, type Status } from '../api/types';

const TONES = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  info: 'bg-sky-50 text-sky-700 ring-sky-200',
  accent: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
};

type Tone = keyof typeof TONES;

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const STATUS_TONES: Record<Status, Tone> = {
  not_started: 'neutral',
  in_progress: 'warning',
  completed: 'success',
};

const LEVEL_TONES: Record<Level, Tone> = {
  beginner: 'neutral',
  intermediate: 'info',
  advanced: 'accent',
  expert: 'success',
};

export function StatusBadge({ status }: { status: Status }) {
  return <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function LevelBadge({ level }: { level: Level }) {
  return <Badge tone={LEVEL_TONES[level]}>{LEVEL_LABELS[level]}</Badge>;
}
