import { Link } from 'react-router-dom';
import { History, MessageSquare, Package, RefreshCw } from 'lucide-react';
import { Card, EmptyState, ErrorBanner, SkeletonRows } from './ui';
import { StatusBadge } from './badges';
import { formatDate, formatDateTime } from '../lib/format';

const ENTRY_ICON = { STATUS_CHANGE: RefreshCw, PART_ADDED: Package, NOTE_ADDED: MessageSquare };

export default function HistoryTimeline({ history, isLoading, error, onRetry }) {
  if (isLoading) return <SkeletonRows rows={3} />;
  if (error) return <ErrorBanner error={error} onRetry={onRetry} />;
  if (!history || history.length === 0) {
    return (
      <Card>
        <EmptyState icon={History} title="No service history" description="Service requests for this product and everything that happened on them will be listed here." />
      </Card>
    );
  }
  return (
    <div className="space-y-5">
      {history.map((h) => (
        <Card key={h.requestId} className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div>
              <Link to={`/requests/${h.requestId}`} className="font-semibold text-brand-700 hover:underline">
                Request #{h.requestId}
              </Link>
              <span className="ml-2 text-xs text-slate-500">opened {formatDate(h.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              {h.inWarranty && <span className="text-xs font-medium text-emerald-700">In warranty</span>}
              <StatusBadge status={h.status} />
            </div>
          </div>
          <p className="px-5 pt-4 text-slate-700">{h.issueDescription}</p>
          <ol className="relative space-y-4 px-5 py-4">
            {h.entries.map((e, i) => {
              const Icon = ENTRY_ICON[e.type] || RefreshCw;
              return (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-slate-800">{e.description}</p>
                    <p className="text-xs text-slate-500">
                      {e.actorName ? `${e.actorName} · ` : ''}
                      {formatDateTime(e.timestamp)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      ))}
    </div>
  );
}
