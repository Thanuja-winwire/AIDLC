import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useRequest } from '../hooks/useApi.js';
import { formatDateTime } from '../lib/format.js';
import { ErrorBanner, PageHeader, Skeleton } from '../components/ui.jsx';
import { PriorityBadge, StatusBadge } from '../components/badges.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import RequestActions from '../components/RequestActions.jsx';
import PartsAndNotes from '../components/PartsAndNotes.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: r, isLoading, error, refetch } = useRequest(id);

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error?.status === 404 || error?.status === 403) return <NotFoundPage />;
  if (error) return <ErrorBanner error={error} onRetry={refetch} />;

  const info = [
    ['Product', <Link key="p" className="text-brand-700 hover:underline" to={user.role === 'TECHNICIAN' ? '#' : `/products/${r.productId}`}>{r.productName}</Link>],
    ['Serial number', r.productSerialNumber], ['Customer', r.customerName],
    ['Technician', r.technicianName || 'Not assigned yet'], ['Scheduled for', formatDateTime(r.scheduledAt)],
    ['Warranty', r.inWarranty ? 'In warranty at submission' : 'Out of warranty at submission'],
    ['Submitted', formatDateTime(r.createdAt)], ['Completed', formatDateTime(r.completedAt)],
  ];

  return (
    <>
      <PageHeader
        title={`Request #${r.id}`}
        subtitle={r.productName}
        actions={<div className="flex items-center gap-2"><PriorityBadge priority={r.priority} /><StatusBadge status={r.status} /></div>}
      />
      <div className="card mb-6 p-6"><StatusTimeline status={r.status} /></div>
      <div className="mb-6"><RequestActions request={r} user={user} /></div>
      <div className="card mb-6 p-6">
        <h3 className="mb-2">Issue</h3>
        <p className="whitespace-pre-wrap text-slate-700">{r.issueDescription}</p>
        {r.completionSummary && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-emerald-900">
            <p className="text-xs font-semibold uppercase">Completion summary</p>
            <p className="whitespace-pre-wrap">{r.completionSummary}</p>
          </div>
        )}
        <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {info.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd className="text-slate-900">{v}</dd></div>)}
        </dl>
      </div>
      <PartsAndNotes request={r} user={user} />
    </>
  );
}
