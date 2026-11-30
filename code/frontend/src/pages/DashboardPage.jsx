import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, ClipboardList, Package, Plus, UserX, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useProducts, useRequests } from '../hooks/useApi';
import { Button, Card, EmptyState, ErrorBanner, PageHeader, Skeleton } from '../components/ui';
import { StatusBadge } from '../components/badges';
import { formatDateTime } from '../lib/format';

function Stat({ icon: Icon, label, value, tone = 'brand', loading, to }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    slate: 'bg-slate-100 text-slate-600',
  };
  const body = (
    <Card className="flex items-center gap-4 p-5 transition hover:shadow-md">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        {loading ? <Skeleton className="mt-1 h-7 w-10" /> : <p className="text-2xl font-semibold text-slate-900">{value}</p>}
      </div>
    </Card>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

function RecentRequests({ requests, loading, error, refetch, emptyAction }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2>Recent service requests</h2>
        <Link to="/requests" className="text-sm font-medium text-brand-600 hover:underline">
          View all
        </Link>
      </div>
      {error ? (
        <div className="p-4">
          <ErrorBanner error={error} onRetry={refetch} />
        </div>
      ) : loading ? (
        <div className="space-y-3 p-5">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : requests.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No service requests yet" description="Requests will show up here as soon as they exist." action={emptyAction} />
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.slice(0, 6).map((r) => (
            <li key={r.id}>
              <Link to={`/requests/${r.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">
                    #{r.id} · {r.productName}
                  </p>
                  <p className="truncate text-xs text-slate-500">{r.issueDescription}</p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isCustomer = user.role === 'CUSTOMER';
  const isAdmin = user.role === 'ADMIN';
  const isTech = user.role === 'TECHNICIAN';

  const reqQuery = useRequests({ size: 100 });
  // the products endpoint is not available to technicians, so only customers load it here
  const productsQuery = useProducts(isCustomer);
  const requests = reqQuery.data ? reqQuery.data.content : [];
  const open = requests.filter((r) => r.status !== 'COMPLETED' && r.status !== 'CANCELLED');
  const loading = reqQuery.isLoading;

  const subtitle = isCustomer
    ? 'Your products, warranties and repairs at a glance'
    : isAdmin
      ? 'Overview of all service activity'
      : 'Your assigned jobs and upcoming schedule';

  const upcoming = requests
    .filter((r) => r.status === 'SCHEDULED' && r.scheduledAt)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))[0];

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}`}
        subtitle={subtitle}
        actions={
          isCustomer && (
            <Link to="/products/new">
              <Button icon={Plus}>Register product</Button>
            </Link>
          )
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat icon={Wrench} label="Open requests" value={open.length} tone="amber" loading={loading} to="/requests" />
        <Stat
          icon={CheckCircle2}
          label="Completed"
          value={requests.filter((r) => r.status === 'COMPLETED').length}
          tone="emerald"
          loading={loading}
        />
        {isCustomer && <Stat icon={Package} label="Registered products" value={productsQuery.data ? productsQuery.data.length : 0} loading={productsQuery.isLoading} to="/products" />}
        {isAdmin && <Stat icon={UserX} label="Awaiting assignment" value={requests.filter((r) => r.status === 'SUBMITTED').length} tone="slate" loading={loading} to="/requests?status=SUBMITTED" />}
        {isTech && (
          <Stat icon={CalendarClock} label="Next visit" value={upcoming ? formatDateTime(upcoming.scheduledAt) : 'None'} loading={loading} to="/schedule" />
        )}
      </div>

      <RecentRequests
        requests={requests}
        loading={loading}
        error={reqQuery.error}
        refetch={reqQuery.refetch}
        emptyAction={
          isCustomer && (
            <Link to="/products">
              <Button variant="secondary">Go to my products</Button>
            </Link>
          )
        }
      />
    </>
  );
}
