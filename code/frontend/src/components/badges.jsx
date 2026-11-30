import { CheckCircle2, Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PRIORITY_LABELS, STATUS_LABELS, warrantyText } from '../lib/format';
import { cx } from './ui';

const BASE = 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';

const STATUS_STYLES = {
  SUBMITTED: 'bg-slate-100 text-slate-700 ring-slate-300',
  ASSIGNED: 'bg-blue-50 text-blue-700 ring-blue-200',
  SCHEDULED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-800 ring-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-200',
};

export function StatusBadge({ status }) {
  return (
    <span className={cx(BASE, STATUS_STYLES[status] || STATUS_STYLES.SUBMITTED)}>
      {status === 'COMPLETED' && <CheckCircle2 className="h-3 w-3" />}
      {status === 'IN_PROGRESS' && <Clock className="h-3 w-3" />}
      {STATUS_LABELS[status] || status}
    </span>
  );
}

const PRIORITY_STYLES = {
  LOW: 'bg-slate-50 text-slate-600 ring-slate-200',
  MEDIUM: 'bg-sky-50 text-sky-700 ring-sky-200',
  HIGH: 'bg-orange-50 text-orange-700 ring-orange-200',
  URGENT: 'bg-red-50 text-red-700 ring-red-200',
};

export function PriorityBadge({ priority }) {
  return <span className={cx(BASE, PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM)}>{PRIORITY_LABELS[priority] || priority}</span>;
}

export function WarrantyBadge({ state, daysRemaining }) {
  const active = state === 'ACTIVE';
  return (
    <span className={cx(BASE, active ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200')}>
      {active ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
      {warrantyText(state, daysRemaining)}
    </span>
  );
}
