import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { useRequests } from '../hooks/useApi.js';
import { formatDateTime } from '../lib/format.js';
import { EmptyState, ErrorBanner, PageHeader, TableSkeleton } from '../components/ui.jsx';
import { PriorityBadge, StatusBadge } from '../components/badges.jsx';

export default function TechnicianSchedulePage() {
  const { data, isLoading, error, refetch } = useRequests({ size: 100 });
  const jobs = (data?.content || [])
    .filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status))
    .sort((a, b) => {
      if (!a.scheduledAt && !b.scheduledAt) return 0;
      if (!a.scheduledAt) return 1;
      if (!b.scheduledAt) return -1;
      return new Date(a.scheduledAt) - new Date(b.scheduledAt);
    });

  return (
    <>
      <PageHeader title="My schedule" subtitle="Assigned jobs ordered by repair date" />
      <ErrorBanner error={error} onRetry={refetch} />
      {isLoading ? <TableSkeleton /> : jobs.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No open jobs">Jobs assigned to you will appear here.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {jobs.map((r) => (
            <li key={r.id}>
              <Link to={`/requests/${r.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:shadow-md">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">#{r.id} - {r.productName}</p>
                  <p className="truncate text-slate-500">{r.issueDescription}</p>
                  <p className="mt-1 text-xs text-slate-500">Customer: {r.customerName}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-medium text-slate-800">{r.scheduledAt ? formatDateTime(r.scheduledAt) : 'Not scheduled yet'}</span>
                  <div className="flex gap-2"><PriorityBadge priority={r.priority} /><StatusBadge status={r.status} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
