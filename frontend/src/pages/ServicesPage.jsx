import { useState } from 'react'
import Layout from '../components/Layout'
import ServiceForm from '../components/ServiceForm'
import useServices from '../hooks/useServices'

export default function ServicesPage() {
  const { services, loading, error, refresh, createService, updateService, deactivateService } = useServices()
  const [editing, setEditing] = useState(null) // null | 'new' | service
  const [actionError, setActionError] = useState(null)

  const save = async (data) => {
    if (editing === 'new') await createService(data)
    else await updateService(editing.id, data)
    setEditing(null)
  }

  const deactivate = async (id) => {
    setActionError(null)
    try {
      await deactivateService(id)
    } catch (e) {
      setActionError(e.message)
    }
  }

  return (
    <Layout
      title="Services & pricing"
      subtitle="Manage the catalog customers and staff order from."
      actions={!editing && <button className="btn-primary" onClick={() => setEditing('new')}>+ New service</button>}
    >
      {editing && (
        <div className="mb-6">
          <ServiceForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {actionError && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</div>
      )}

      {loading ? (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-8 text-slate-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          Loading services…
        </div>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="font-medium text-red-800">Couldn’t load services</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button className="btn-secondary mt-4" onClick={refresh}>Try again</button>
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-medium">No services yet</p>
          <p className="mt-1 text-sm text-slate-500">Create your first service to start taking orders.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{s.name}</div>
                    {s.description && <div className="text-slate-500">{s.description}</div>}
                  </td>
                  <td className="px-4 py-3 tabular-nums">${Number(s.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {s.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button className="btn-secondary" onClick={() => setEditing(s)}>Edit</button>
                      {s.active && <button className="btn-danger" onClick={() => deactivate(s.id)}>Deactivate</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  )
}
