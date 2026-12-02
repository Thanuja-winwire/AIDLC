import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ErrorState, Modal, PageHeader, Spinner, fmtMoney, statusColor } from '../../components/ui.jsx'
import { getCustomer } from './api.js'
import CustomerForm from './CustomerForm.jsx'
import Timeline from '../interactions/Timeline.jsx'
import InteractionForm from '../interactions/InteractionForm.jsx'
import ReminderList from '../reminders/ReminderList.jsx'
import { listLeads } from '../leads/api.js'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const cid = Number(id)
  const [tab, setTab] = useState('timeline')
  const [edit, setEdit] = useState(false)
  const [log, setLog] = useState(false)
  const { data: c, isLoading, error } = useQuery({ queryKey: ['customer', cid], queryFn: () => getCustomer(cid) })
  const leads = useQuery({ queryKey: ['leads', { customer_id: cid }], queryFn: () => listLeads({ page_size: 100 }), enabled: tab === 'leads' })

  if (isLoading) return <Spinner />
  if (error) return <ErrorState error={error} />

  const tabs = [['timeline', 'Timeline'], ['reminders', 'Reminders'], ['leads', 'Leads']]
  const customerLeads = (leads.data?.items || []).filter((l) => l.customer_id === cid)

  return (
    <div>
      <PageHeader
        title={c.name}
        subtitle={[c.company, c.email, c.phone].filter(Boolean).join(' · ') || 'No contact details'}
        actions={<Button variant="secondary" onClick={() => setEdit(true)}><Pencil className="h-4 w-4" />Edit</Button>}
      />
      <Card className="mb-6 grid gap-4 text-sm sm:grid-cols-3">
        <div><h3>Owner</h3><p className="mt-1">{c.owner_name}</p></div>
        <div><h3>Address</h3><p className="mt-1">{c.address || '—'}</p></div>
        <div><h3>Notes</h3><p className="mt-1">{c.notes || '—'}</p></div>
      </Card>
      <div className="mb-4 flex gap-1 border-b border-slate-200">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'timeline' && (
        <div className="space-y-4">
          <Button onClick={() => setLog(true)}><Plus className="h-4 w-4" />Log interaction</Button>
          <Timeline target={{ customer_id: cid }} />
        </div>
      )}
      {tab === 'reminders' && <ReminderList target={{ customer_id: cid }} />}
      {tab === 'leads' && (
        leads.isLoading ? <Spinner /> : customerLeads.length === 0 ? (
          <EmptyState title="No leads linked" message="Leads converted into or attached to this customer appear here." />
        ) : (
          <div className="space-y-2">
            {customerLeads.map((l) => (
              <Link key={l.id} to={`/leads/${l.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-card hover:border-brand-200">
                <span className="font-medium">{l.name}</span>
                <span className="flex items-center gap-3 text-sm text-slate-500">{fmtMoney(l.estimated_value)}<Badge color={statusColor[l.status]}>{l.status}</Badge></span>
              </Link>
            ))}
          </div>
        )
      )}
      {edit && <Modal title="Edit customer" onClose={() => setEdit(false)}><CustomerForm customer={c} onClose={() => setEdit(false)} /></Modal>}
      {log && <Modal title="Log interaction" onClose={() => setLog(false)}><InteractionForm target={{ customer_id: cid }} onDone={() => setLog(false)} /></Modal>}
    </div>
  )
}
