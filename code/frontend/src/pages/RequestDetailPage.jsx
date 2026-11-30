import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useRequest } from '../hooks/useApi';
import { Card, ErrorBanner, PageHeader, Skeleton } from '../components/ui';
import { PriorityBadge, StatusBadge } from '../components/badges';
import StatusTimeline from '../components/StatusTimeline';
import RequestActions from '../components/RequestActions';
import PartsAndNotes from '../components/PartsAndNotes';
import { formatDateTime, isFinalStatus } from '../lib/format';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-900">{children || '—'}</dd>
    </div>
  );
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: r, isLoading, error, refetch } = useRequest(id);

  const back = (
    <Link to="/requests" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
      <ArrowLeft className="h-4 w-4" /> Back to requests
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {back}
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-24" />
          <Skeleton className="h-40" />
        </div>
      </>
    );
  }
  if (error) {
    return (
      <>
        {back}
        <ErrorBanner error={error} onRetry={refetch} />
      </>
    );
  }

  const final = isFinalStatus(r.status);
  const canEditPartsNotes = !final && (user.role === 'TECHNICIAN' || user.role === 'ADMIN');

  return (
    <>
      {back}
      <PageHeader
        title={`Request #${r.id}`}
        subtitle={`${r.productName} · S/N ${r.productSerialNumber}`}
        actions={<RequestActions request={r} user={user} />}
      />

      <Card className="mb-6 p-6">
        <StatusTimeline status={r.status} />
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <StatusBadge status={r.status} />
            <PriorityBadge priority={r.priority} />
            {r.inWarranty ? (
              <span className="text-xs font-medium text-emerald-700">In warranty when submitted</span>
            ) : (
              <span className="text-xs font-medium text-red-700">Out of warranty when submitted</span>
            )}
          </div>
          <h3 className="mb-1">Issue</h3>
          <p className="whitespace-pre-wrap text-slate-700">{r.issueDescription}</p>
          {r.completionSummary && (
            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="mb-1 text-emerald-900">Completion summary</h3>
              <p className="whitespace-pre-wrap text-emerald-900">{r.completionSummary}</p>
            </div>
          )}
        </Card>
        <Card className="p-6">
          <dl className="space-y-4">
            <Detail label="Customer">{r.customerName}</Detail>
            <Detail label="Technician">{r.technicianName || 'Not assigned yet'}</Detail>
            <Detail label="Scheduled for">{r.scheduledAt ? formatDateTime(r.scheduledAt) : 'Not scheduled yet'}</Detail>
            <Detail label="Submitted">{formatDateTime(r.createdAt)}</Detail>
            {r.completedAt && <Detail label="Completed">{formatDateTime(r.completedAt)}</Detail>}
          </dl>
        </Card>
      </div>

      {final && <p className="mb-4 text-sm text-slate-500">This request is closed, so parts and notes are read-only.</p>}
      <PartsAndNotes requestId={r.id} canEdit={canEditPartsNotes} isAdmin={user.role === 'ADMIN'} />
    </>
  );
}
