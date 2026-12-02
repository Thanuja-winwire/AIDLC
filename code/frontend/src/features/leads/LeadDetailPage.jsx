import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowRightLeft, Pencil, Plus, UserCheck } from 'lucide-react'
import { Badge, Button, Card, ErrorState, Modal, PageHeader, Spinner, fmtDateTime, fmtMoney, statusColor } from '../../components/ui.jsx'
import { convertLead, getLead } from './api.js'
import { getHistory, listStages, moveLead } from '../pipeline/api.js'
import LeadForm from './LeadForm.jsx'
import Timeline from '../interactions/Timeline.jsx'
import InteractionForm from '../interactions/InteractionForm.jsx'
import ReminderList from '../reminders/ReminderList.jsx'

export default function LeadDetailPage() {
  const { id } = useParams()
  const lid = Number(id)
  const qc = useQueryClient()
  const [edit, setEdit] = useState(false)
  const [log, setLog] = useState(false)
  const [err, setErr] = useState('')
  const { data: lead, isLoading, error } = useQuery({ queryKey: ['lead', lid], queryFn: () => getLead(lid) })
  const stages = useQuery({ queryKey: ['stages'], queryFn: listStages })
  const history = useQuery({ queryKey: ['lead-history', lid], queryFn: () => getHistory(lid) })

  const refresh = () => ['lead', 'lead-history', 'leads', 'board', 'customers'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  const move = useMutation({ mutationFn: (sid) => moveLead(lid, sid), onSuccess: () => { setErr(''); refresh() }, onError: (e) => setErr(e.message) })
  const convert = useMutation({ mutationFn: () => convertLead(lid), onSuccess: () => { setErr(''); refresh() }, onError: (e) => setErr(e.message) })

  if (isLoading) return <Spinner />
  if (error) return <ErrorState error={error} />

  return (
    <div>
      <PageHeader
        title={lead.name}
        subtitle={[lead.company, lead.email, lead.phone].filter(Boolean).join(' · ') || 'No contact details'}
        actions={
          <>
            <Button variant="secondary" onClick={() => setEdit(true)}><Pencil className="h-4 w-4" />Edit</Button>
            {lead.status !== 'converted' && (
              <Button onClick={() => convert.mutate()} disabled={convert.isPending}><UserCheck className="h-4 w-4" />Convert to customer</Button>
            )}
          </>
        }
      />
      {err && <div className="mb-4"><ErrorState error={{ message: err }} /></div>}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="grid gap-4 text-sm sm:grid-cols-3">
            <div><h3>Status</h3><p className="mt-1"><Badge color={statusColor[lead.status]}>{lead.status}</Badge></p></div>
            <div><h3>Value</h3><p className="mt-1">{fmtMoney(lead.estimated_value)}</p></div>
            <div><h3>Owner</h3><p className="mt-1">{lead.owner_name}</p></div>
            <div><h3>Source</h3><p className="mt-1">{lead.source || '—'}</p></div>
            <div className="sm:col-span-2">
              <h3>Stage</h3>
              <select className="mt-1" value={lead.stage_id} disabled={move.isPending || lead.status === 'converted'} onChange={(e) => move.mutate(Number(e.target.value))} aria-label="Move to stage">
                {(stages.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            {lead.customer_id && (
              <div className="sm:col-span-3">
                <Link to={`/customers/${lead.customer_id}`} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
                  <ArrowRightLeft className="h-4 w-4" />View linked customer
                </Link>
              </div>
            )}
          </Card>
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2>Interactions</h2>
              <Button onClick={() => setLog(true)}><Plus className="h-4 w-4" />Log interaction</Button>
            </div>
            <Timeline target={{ lead_id: lid }} />
          </section>
        </div>
        <div className="space-y-6">
          <section>
            <h2 className="mb-3">Reminders</h2>
            <ReminderList target={{ lead_id: lid }} />
          </section>
          <Card>
            <h3 className="mb-3">Stage history</h3>
            {history.isLoading ? <Spinner /> : (history.data || []).length === 0 ? (
              <p className="text-sm text-slate-500">No stage changes yet.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {history.data.map((h) => (
                  <li key={h.id} className="border-l-2 border-brand-200 pl-3">
                    <p className="font-medium">{h.from_stage_name ? `${h.from_stage_name} → ` : ''}{h.to_stage_name}</p>
                    <p className="text-xs text-slate-500">{h.changed_by_name} · {fmtDateTime(h.changed_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      {edit && <Modal title="Edit lead" onClose={() => setEdit(false)}><LeadForm lead={lead} onClose={() => setEdit(false)} /></Modal>}
      {log && <Modal title="Log interaction" onClose={() => setLog(false)}><InteractionForm target={{ lead_id: lid }} onDone={() => setLog(false)} /></Modal>}
    </div>
  )
}
