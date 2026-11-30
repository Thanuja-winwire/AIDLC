import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, ClipboardList, Package, Plus, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { useProducts, useRequests } from '../hooks/useApi.js';
import { formatDateTime } from '../lib/format.js';
import { EmptyState, ErrorBanner, PageHeader, Skeleton } from '../components/ui.jsx';
import { StatusBadge } from '../components/badges.jsx';

function Stat({ icon: Icon, label, value, tone = 'brand', loading }) {
  const tones = { brand: 'bg-brand-50 text-brand-600', amber: 'bg-amber-50 text-amber-600', green: 'bg-emerald-50 text-emerald-600', blue: 'bg-blue-50 text-blue-600' };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={22} /></div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        {loading ? <Skeleton className="mt-1 h-7 w-10" /> : <p className="text-2xl font-semibold text-slate-900">{value}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isCustomer = user.role === 'CUSTOMER';
  const isAdmin = user.role === 'ADMIN';
  const isTech = user.role === 'TECHNICIAN';
  const requests = useRequests({ size: 100 });
  const products = useProducts();
  const items = requests.data?.content || [];
  const open = items.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));
  const unassigned = items.filter((r) => r.status === 'SUBMITTED');
  const completed = items.filter((r) => r.status === 'COMPLETED');
  const upcoming = items
    .filter((r) => r.status === 'SCHEDULED' && r.scheduledAt)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  const recent = items.slice(0, 5);

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}`}
        subtitle={isCustomer ? 'Your products and repairs at a glance' : isTech ? 'Your assigned jobs' : 'Service operations overview'}
        actions={isCustomer && <Link to="/products/new" className="btn-primary"><Plus size={16} /> Register product</Link>}
      />
      <ErrorBanner error={requests.error} onRetry={requests.refetch} />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(isCustomer || isAdmin) && <Stat icon={Package} label="Products" value={products.data?.length ?? 0} loading={products.isLoading} />}
        <Stat icon={ClipboardList} label={isTech ? 'Open jobs' : 'Open requests'} value={open.length} tone="blue" loading={requests.isLoading} />
        {isAdmin && <Stat icon={Wrench} label="Awaiting assignment" value={unassigned.length} tone="amber" loading={requests.isLoading} />}
        {isTech && <Stat icon={CalendarClock} label="Scheduled" value={upcoming.length} tone="amber" loading={requests.isLoading} />}
        <Stat icon={CheckCircle2} label="Completed" value={completed.length} tone="green" loading={requests.isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3">Recent requests</h2>
          {requests.isLoading ? <Skeleton className="h-40 w-full" /> : recent.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No service requests yet">
              {isCustomer ? 'Open a product and submit a request when something needs repair.' : 'Requests will show up here once created.'}
            </EmptyState>
          ) : (
            <ul className="card divide-y divide-slate-100">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link to={`/requests/${r.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">#{r.id} - {r.productName}</p>
                      <p className="truncate text-xs text-slate-500">{r.issueDescription}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-3">Upcoming repairs</h2>
          {requests.isLoading ? <Skeleton className="h-40 w-full" /> : upcoming.length === 0 ? (
            <EmptyState icon={CalendarClock} title="Nothing scheduled">Scheduled repairs will be listed here.</EmptyState>
          ) : (
            <ul className="card divide-y divide-slate-100">
              {upcoming.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link to={`/requests/${r.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50">
                    <span className="font-medium text-slate-900">#{r.id} - {r.productName}</span>
                    <span className="text-slate-500">{formatDateTime(r.scheduledAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
