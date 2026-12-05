import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, money } from '../api/client'
import { useResource } from '../hooks/useResource'
import { Button, EmptyState, ErrorBanner, Loading, PageHeader, StatusBadge } from '../components/ui'

export default function Proposals() {
  const { data, loading, error, reload } = useResource('/api/proposals/mine')
  const [err, setErr] = useState('')
  const withdraw = async (id) => {
    setErr('')
    try { await api.post(`/api/proposals/${id}/withdraw`); reload() } catch (e) { setErr(e.message) }
  }
  return (
    <>
      <PageHeader title="My proposals" subtitle="Track every proposal you have submitted." />
      {loading && <Loading />}
      <ErrorBanner message={error || err} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="📝" title="No proposals yet" message="Browse published projects and send your first proposal." action={<Link to="/browse"><Button>Browse projects</Button></Link>} />}
      <div className="space-y-3">
        {data?.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <div>
              <Link to={`/projects/${p.project_id}`} className="font-semibold text-brand-700 hover:underline">{p.project_title}</Link>
              <div className="mt-1 text-sm text-slate-500">{money(p.bid_amount)} · {p.estimated_days} days</div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={p.status} />
              {p.contract_id && <Link to={`/contracts/${p.contract_id}`}><Button variant="secondary">Open contract</Button></Link>}
              {p.status === 'pending' && <Button variant="secondary" onClick={() => withdraw(p.id)}>Withdraw</Button>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
