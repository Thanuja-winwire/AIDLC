import { Link } from 'react-router-dom'
import { money } from '../api/client'
import { useResource } from '../hooks/useResource'
import { EmptyState, ErrorBanner, Loading, PageHeader, Stat, StatusBadge } from '../components/ui'

export default function AdminOverview() {
  const { data, loading, error, reload } = useResource('/api/admin/overview')
  return (
    <>
      <PageHeader title="Platform overview" subtitle="Read-only view of activity and recorded payments." />
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Clients" value={data.users.client} />
            <Stat label="Freelancers" value={data.users.freelancer} />
            <Stat label="Contracts" value={`${data.active_contracts} / ${data.contracts}`} tone="green" />
            <Stat label="Total paid" value={money(data.total_paid)} tone="green" />
          </div>
          <h2 className="mb-3 text-lg font-semibold">All payments</h2>
          {data.payments.length === 0 ? <EmptyState icon="💳" title="No payments recorded" /> : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Milestone</th><th className="px-5 py-3">Contract</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3">{p.paid_on}</td>
                      <td className="px-5 py-3">{p.milestone_title}</td>
                      <td className="px-5 py-3"><Link className="text-brand-700 hover:underline" to={`/contracts/${p.contract_id}`}>#{p.contract_id}</Link></td>
                      <td className="px-5 py-3 font-medium">{money(p.amount)}</td>
                      <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}
