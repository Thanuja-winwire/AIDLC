import { Link } from 'react-router-dom'
import { useResource } from '../hooks/useResource'
import { money } from '../api/client'
import { EmptyState, ErrorBanner, Loading, PageHeader, StatusBadge } from '../components/ui'

export default function Contracts() {
  const { data, loading, error, reload } = useResource('/api/contracts')
  return (
    <>
      <PageHeader title="Contracts" subtitle="Agreements between clients and freelancers." />
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="🤝" title="No contracts yet" message="A contract is created when a client accepts a proposal." />}
      <div className="space-y-3">
        {data?.map((c) => (
          <Link key={c.id} to={`/contracts/${c.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-md">
            <div>
              <div className="font-semibold text-slate-900">{c.project_title}</div>
              <div className="mt-1 text-sm text-slate-500">{c.client_name} ↔ {c.freelancer_name}</div>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold">{money(c.amount)}</span>
              <StatusBadge status={c.status} />
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
