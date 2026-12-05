import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useResource } from '../hooks/useResource'
import { money } from '../api/client'
import { EmptyState, ErrorBanner, Loading, PageHeader, StatusBadge } from '../components/ui'

export default function Browse() {
  const [q, setQ] = useState('')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const params = new URLSearchParams()
  if (q.trim()) params.set('q', q.trim())
  if (min) params.set('min_budget', min)
  if (max) params.set('max_budget', max)
  params.set('status', 'published')
  const { data, loading, error, reload } = useResource(`/api/projects?${params}`)

  return (
    <>
      <PageHeader title="Browse projects" subtitle="Find published projects that match your skills." />
      <div className="mb-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:grid-cols-3">
        <input className="input" placeholder="Search title or description" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <input className="input" type="number" min="0" placeholder="Min budget" aria-label="Minimum budget" value={min} onChange={(e) => setMin(e.target.value)} />
        <input className="input" type="number" min="0" placeholder="Max budget" aria-label="Maximum budget" value={max} onChange={(e) => setMax(e.target.value)} />
      </div>
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="🔍" title="No projects found" message="Try a different search or widen the budget range." />}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-slate-900 group-hover:text-brand-700">{p.title}</h3>
              {p.my_proposal_status && <StatusBadge status={p.my_proposal_status} />}
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900">{money(p.budget)}</span>
              <span className="text-slate-500">{p.client_name}{p.deadline ? ` · due ${p.deadline}` : ''}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
