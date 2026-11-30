import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { useRequests, useTechnicians } from '../hooks/useApi.js';
import { formatDate, formatDateTime, STATUS_LABELS } from '../lib/format.js';
import { EmptyState, ErrorBanner, PageHeader, TableSkeleton } from '../components/ui.jsx';
import { PriorityBadge, StatusBadge } from '../components/badges.jsx';

export default function RequestListPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const [params, setParams] = useSearchParams();
  const filter = {
    status: params.get('status') || '',
    technicianId: isAdmin ? params.get('technicianId') || '' : '',
    from: isAdmin ? params.get('from') || '' : '',
    to: isAdmin ? params.get('to') || '' : '',
    page: params.get('page') || 0,
    size: 20,
  };
  const { data, isLoading, error, refetch } = useRequests(filter);
  const techs = useTechnicians(isAdmin);
  const setFilter = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    if (k !== 'page') next.delete('page');
    setParams(next);
  };
  const items = data?.content || [];
  const filtered = Boolean(filter.status || filter.technicianId || filter.from || filter.to);

  return (
    <>
      <PageHeader
        title="Service requests"
        subtitle={isAdmin ? 'All requests across customers' : user.role === 'TECHNICIAN' ? 'Jobs assigned to you' : 'Your repair requests'}
        actions={user.role === 'CUSTOMER' && <Link to="/requests/new" className="btn-primary"><Plus size={16} /> New request</Link>}
      />
      <div className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        <div>
          <label className="label">Status</label>
          <select className="input" value={filter.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {isAdmin && (
          <>
            <div>
              <label className="label">Technician</label>
              <select className="input" value={filter.technicianId} onChange={(e) => setFilter('technicianId', e.target.value)}>
                <option value="">Any technician</option>
                {(techs.data || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div><label className="label">From</label><input type="date" className="input" value={filter.from} onChange={(e) => setFilter('from', e.target.value)} /></div>
            <div><label className="label">To</label><input type="date" className="input" value={filter.to} onChange={(e) => setFilter('to', e.target.value)} /></div>
          </>
        )}
        {filtered && <button className="btn-secondary" onClick={() => setParams({})}>Clear filters</button>}
      </div>
      <ErrorBanner error={error} onRetry={refetch} />
      {isLoading ? <TableSkeleton /> : items.length === 0 ? (
        <EmptyState icon={ClipboardList} title={filtered ? 'No matching requests' : 'No service requests yet'}>
          {filtered ? 'Try changing or clearing the filters.' : 'New requests will appear here.'}
        </EmptyState>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Request</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Technician</th>
                  <th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Scheduled</th><th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3"><Link className="font-medium text-brand-700 hover:underline" to={`/requests/${r.id}`}>#{r.id} {r.productName}</Link></td>
                    <td className="px-4 py-3">{r.customerName}</td>
                    <td className="px-4 py-3">{r.technicianName || <span className="text-slate-400">Unassigned</span>}</td>
                    <td className="px-4 py-3"><PriorityBadge priority={r.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3">{formatDateTime(r.scheduledAt)}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
              <span className="text-slate-500">Page {data.page + 1} of {data.totalPages}</span>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={data.page === 0} onClick={() => setFilter('page', String(data.page - 1))}>Previous</button>
                <button className="btn-secondary" disabled={data.page + 1 >= data.totalPages} onClick={() => setFilter('page', String(data.page + 1))}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
