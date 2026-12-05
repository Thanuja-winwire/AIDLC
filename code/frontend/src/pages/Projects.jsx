import { Link } from 'react-router-dom'
import { useResource } from '../hooks/useResource'
import { money } from '../api/client'
import { Button, EmptyState, ErrorBanner, Loading, PageHeader, StatusBadge } from '../components/ui'

export default function Projects() {
  const { data, loading, error, reload } = useResource('/api/projects')
  return (
    <>
      <PageHeader title="My projects" subtitle="Draft, publish and manage your projects." action={<Link to="/projects/new"><Button>+ New project</Button></Link>} />
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && data.length === 0 && (
        <EmptyState icon="🗂️" title="No projects yet" message="Create your first project, add requirements and publish it to receive proposals." action={<Link to="/projects/new"><Button>Create project</Button></Link>} />
      )}
      {data && data.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3">Title</th><th className="px-5 py-3">Budget</th><th className="px-5 py-3">Proposals</th><th className="px-5 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium"><Link className="text-brand-700 hover:underline" to={`/projects/${p.id}`}>{p.title}</Link></td>
                  <td className="px-5 py-3">{money(p.budget)}</td>
                  <td className="px-5 py-3">{p.proposal_count}</td>
                  <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
