import { PRIORITY_LABELS, STATUS_LABELS, warrantyLabel } from '../lib/format.js';

export const STATUS_STYLES = {
  SUBMITTED: 'bg-slate-100 text-slate-700 ring-slate-200',
  ASSIGNED: 'bg-blue-50 text-blue-700 ring-blue-200',
  SCHEDULED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-800 ring-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-200',
};

const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';

export function StatusBadge({ status }) {
  return <span className={`${base} ${STATUS_STYLES[status] || STATUS_STYLES.SUBMITTED}`}>{STATUS_LABELS[status] || status}</span>;
}

export function WarrantyBadge({ product }) {
  const active = product?.warrantyState === 'ACTIVE';
  return (
    <span className={`${base} ${active ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-red-500'}`} />
      {active ? 'In warranty' : 'Expired'}
      {active && <span className="ml-1 font-normal opacity-80">- {warrantyLabel(product)}</span>}
    </span>
  );
}

const PRIORITY_STYLES = {
  LOW: 'bg-slate-100 text-slate-600 ring-slate-200',
  MEDIUM: 'bg-sky-50 text-sky-700 ring-sky-200',
  HIGH: 'bg-orange-50 text-orange-700 ring-orange-200',
  URGENT: 'bg-red-50 text-red-700 ring-red-200',
};

export function PriorityBadge({ priority }) {
  return <span className={`${base} ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM}`}>{PRIORITY_LABELS[priority] || priority}</span>;
}
