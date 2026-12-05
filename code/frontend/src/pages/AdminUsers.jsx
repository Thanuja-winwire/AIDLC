import { useState } from 'react'
import { api } from '../api/client'
import { useResource } from '../hooks/useResource'
import { Button, EmptyState, ErrorBanner, Loading, PageHeader } from '../components/ui'

const FILTERS = [['', 'All'], ['client', 'Clients'], ['freelancer', 'Freelancers'], ['admin', 'Admins']]

export default function AdminUsers() {
  const [role, setRole] = useState('')
  const { data, loading, error, reload } = useResource(`/api/admin/users${role ? `?role=${role}` : ''}`)
  const [err, setErr] = useState('')

  const toggle = async (u) => {
    setErr('')
    try { await api.post(`/api/admin/users/${u.id}/${u.is_active ? 'suspend' : 'reactivate'}`); reload() } catch (e) { setErr(e.message) }
  }

  return (
    <>
      <PageHeader title="Users" subtitle="Suspend or reactivate accounts." />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([v, label]) => (
          <button key={v} onClick={() => setRole(v)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${role === v ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'}`}>{label}</button>
        ))}
      </div>
      {loading && <Loading />}
      <ErrorBanner message={error || err} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="👥" title="No users match" />}
      {data && data.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-medium">{u.full_name}</td>
                  <td className="px-5 py-3 text-slate-600">{u.email}</td>
                  <td className="px-5 py-3 capitalize">{u.role}</td>
                  <td className="px-5 py-3">{u.is_active ? <span className="text-emerald-700">Active</span> : <span className="text-red-700">Suspended</span>}</td>
                  <td className="px-5 py-3 text-right">
                    {u.role !== 'admin' && <Button variant={u.is_active ? 'danger' : 'secondary'} onClick={() => toggle(u)}>{u.is_active ? 'Suspend' : 'Reactivate'}</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
