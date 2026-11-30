import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useRequests, useTechnicians } from '../hooks/useApi';
import { Button, Card, EmptyState, ErrorBanner, Input, PageHeader, Select, SkeletonRows } from '../components/ui';
import { PriorityBadge, StatusBadge } from '../components/badges';
import { STATUS_LABELS, formatDate, formatDateTime } from '../lib/format';

export default function RequestListPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const isCustomer = user.role === 'CUSTOMER';
  const [params, setParams] = useSearchParams();

  const filter = {
    status: params.get('status') || '',
    technicianId: isAdmin ? params.get('technicianId') || '' : '',
    from: isAdmin ? params.get('from') || '' : '',
    to: isAdmin ? params.get('to') || '' : '',
    page: params.get('page') || 0,
    size: 20,
  };
  const { data, isLoading, error, refetch, isFetching } = useRequests(filter);
  const technicians = useTechnicians(isAdmin);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const hasFilters = Boolean(filter.status || filter.technicianId || filter.from || filter.to);
  const page = Number(filter.page) || 0;

  return (
    <>
      <PageHeader
        title="Service requests"
        subtitle={isAdmin ? 'Every request across the platform' : isCustomer ? 'Repairs you have requested' : 'Jobs assigned to you'}
        actions={
          isCustomer && (
            <Link to="/products">
              <Button icon={Plus}>New request</Button>
            </Link>
          )
        }
      />

      <Card className="mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select aria-label="Status" value={filter.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <>
              <Select aria-label="Technician" value={filter.technicianId} onChange={(e) => setFilter('technicianId', e.target.value)}>
                <option value="">All technicians</option>
                {(technicians.data || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Input type="date" aria-label="From date" value={filter.from} onChange={(e) => setFilter('from', e.target.value)} />
              <Input type="date" aria-label="To date" value={filter.to} onChange={(e) => setFilter('to', e.target.value)} />
            </>
          )}
          {hasFilters && (
            <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </Button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {error ? (
          <div className="p-4">
            <ErrorBanner error={error} onRetry={refetch} />
          </div>
        ) : isLoading ? (
          <SkeletonRows rows={5} />
        ) : data.content.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={hasFilters ? 'No requests match these filters' : 'No service requests yet'}
            description={hasFilters ? 'Try widening or clearing the filters.' : isCustomer ? 'Open a product and choose Request service.' : 'Nothing to show yet.'}
          />
        ) : (
          <>
            <div className={`overflow-x-auto ${isFetching ? 'opacity-70' : ''}`}>
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Request</th>
                    <th className="px-3 py-3 font-medium">Product</th>
                    {!isCustomer && <th className="px-3 py-3 font-medium">Customer</th>}
                    <th className="px-3 py-3 font-medium">Technician</th>
                    <th className="px-3 py-3 font-medium">Scheduled</th>
                    <th className="px-3 py-3 font-medium">Priority</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.content.map((r) => (
                    <tr key={r.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/requests/${r.id}`} className="font-medium text-brand-700 hover:underline">
                          #{r.id}
                        </Link>
                        <div className="text-xs text-slate-500">{formatDate(r.createdAt)}</div>
                      </td>
                      <td className="px-3 py-3">{r.productName}</td>
                      {!isCustomer && <td className="px-3 py-3">{r.customerName}</td>}
                      <td className="px-3 py-3">{r.technicianName || <span className="text-slate-400">Unassigned</span>}</td>
                      <td className="px-3 py-3 whitespace-nowrap">{r.scheduledAt ? formatDateTime(r.scheduledAt) : <span className="text-slate-400">—</span>}</td>
                      <td className="px-3 py-3">
                        <PriorityBadge priority={r.priority} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-sm text-slate-500">
              <span>
                {data.totalElements} request{data.totalElements === 1 ? '' : 's'}
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" disabled={page <= 0} onClick={() => setFilter('page', String(page - 1))}>
                  Previous
                </Button>
                <span>
                  Page {page + 1} of {Math.max(data.totalPages, 1)}
                </span>
                <Button variant="secondary" disabled={page + 1 >= data.totalPages} onClick={() => setFilter('page', String(page + 1))}>
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
