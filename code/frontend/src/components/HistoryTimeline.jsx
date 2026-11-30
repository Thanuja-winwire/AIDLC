import { Link } from 'react-router-dom';
import { ClipboardList, History, StickyNote, Wrench } from 'lucide-react';
import { formatDateTime } from '../lib/format.js';
import { EmptyState } from './ui.jsx';
import { StatusBadge } from './badges.jsx';

const ICONS = { STATUS_CHANGE: ClipboardList, PART_ADDED: Wrench, NOTE_ADDED: StickyNote };

export default function HistoryTimeline({ items }) {
  if (!items || items.length === 0) {
    return <EmptyState icon={History} title="No service history yet">Service requests and repairs will appear here.</EmptyState>;
  }
  return (
    <div className="space-y-6">
      {items.map((h) => (
        <section key={h.requestId} className="card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <Link to={`/requests/${h.requestId}`} className="font-semibold text-brand-700 hover:underline">
                Request #{h.requestId} - {h.productName}
              </Link>
              <p className="text-slate-500">{h.issueDescription}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={h.status} />
              <span className="text-xs text-slate-500">{h.inWarranty ? 'Under warranty' : 'Out of warranty'}</span>
            </div>
          </div>
          <ol className="relative ml-3 space-y-4 border-l border-slate-200 pl-6">
            {h.entries.map((e, i) => {
              const Icon = ICONS[e.type] || ClipboardList;
              return (
                <li key={i} className="relative">
                  <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-4 ring-white">
                    <Icon size={13} />
                  </span>
                  <p className="text-slate-800">{e.description}</p>
                  <p className="text-xs text-slate-500">{e.actorName ? `${e.actorName} - ` : ''}{formatDateTime(e.timestamp)}</p>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
