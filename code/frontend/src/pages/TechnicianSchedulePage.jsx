import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { useRequests } from '../hooks/useApi';
import { Card, EmptyState, ErrorBanner, PageHeader, SkeletonRows } from '../components/ui';
import { PriorityBadge, StatusBadge } from '../components/badges';
import { formatDateTime } from '../lib/format';

export default function TechnicianSchedulePage() {
  const { data, isLoading, error, refetch } = useRequests({ size: 100 });

  const jobs = (data ? data.content : [])
    .filter((r) => r.status !== 'COMPLETED' && r.status !== 'CANCELLED')
    .sort((a, b) => {
      if (a.scheduledAt && b.scheduledAt) return new Date(a.scheduledAt) - new Date(b.scheduledAt);
      if (a.scheduledAt) return -1;
      if (b.scheduledAt) return 1;
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

  return (
    <>
      <PageHeader title="My schedule" subtitle="Your open jobs, soonest first" />
      <Card className="overflow-hidden">
        {error ? (
          <div className="p-4">
            <ErrorBanner error={error} onRetry={refetch} />
          </div>
        ) : isLoading ? (
          <SkeletonRows rows={4} />
        ) : jobs.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No upcoming jobs" description="Jobs will appear here once an admin assigns them to you." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {jobs.map((r) => (
              <li key={r.id}>
                <Link to={`/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">
                        {r.scheduledAt ? formatDateTime(r.scheduledAt) : <span className="text-amber-700">Awaiting schedule</span>}
                      </p>
                      <p className="text-sm text-slate-600">
                        #{r.id} · {r.productName} · {r.customerName}
                      </p>
                      <p className="max-w-xl truncate text-xs text-slate-500">{r.issueDescription}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={r.priority} />
                    <StatusBadge status={r.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
