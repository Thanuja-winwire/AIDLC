import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Settings2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, PageHeader, Spinner, fmtMoney } from '../../components/ui.jsx'
import { getBoard, moveLead } from './api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import StageAdmin from './StageAdmin.jsx'

export default function PipelinePage() {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [admin, setAdmin] = useState(false)
  const [error, setError] = useState('')
  const [over, setOver] = useState(null)
  const { data, isLoading, error: loadErr } = useQuery({ queryKey: ['board'], queryFn: getBoard })

  const move = useMutation({
    mutationFn: ({ leadId, stageId }) => moveLead(leadId, stageId),
    onMutate: async ({ leadId, stageId }) => {
      await qc.cancelQueries({ queryKey: ['board'] })
      const prev = qc.getQueryData(['board'])
      if (prev) {
        let lead
        const stripped = prev.map((c) => {
          const found = c.leads.find((l) => l.id === leadId)
          if (found) lead = found
          return { ...c, leads: c.leads.filter((l) => l.id !== leadId) }
        })
        if (lead) {
          qc.setQueryData(['board'], stripped.map((c) => (c.stage.id === stageId ? { ...c, leads: [{ ...lead, stage_id: stageId }, ...c.leads] } : c)))
        }
      }
      return { prev }
    },
    onError: (e, _v, ctx) => { setError(e.message); if (ctx?.prev) qc.setQueryData(['board'], ctx.prev) },
    onSuccess: () => setError(''),
    onSettled: () => { qc.invalidateQueries({ queryKey: ['board'] }); qc.invalidateQueries({ queryKey: ['leads'] }) },
  })

  const drop = (e, stageId) => {
    e.preventDefault()
    setOver(null)
    const leadId = Number(e.dataTransfer.getData('text/plain'))
    if (leadId) move.mutate({ leadId, stageId })
  }

  return (
    <div>
      <PageHeader
        title="Pipeline"
        subtitle="Drag leads between stages"
        actions={isAdmin && <Button variant="secondary" onClick={() => setAdmin(true)}><Settings2 className="h-4 w-4" />Manage stages</Button>}
      />
      {error && <div className="mb-4"><ErrorState error={{ message: error }} /></div>}
      {isLoading && <Spinner />}
      {loadErr && <ErrorState error={loadErr} />}
      {data && data.length === 0 && <EmptyState title="No stages configured" message="An admin can add pipeline stages." />}
      {data && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {data.map((col) => (
            <div key={col.stage.id}
              onDragOver={(e) => { e.preventDefault(); setOver(col.stage.id) }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => drop(e, col.stage.id)}
              className={`w-72 shrink-0 rounded-xl border p-3 transition ${over === col.stage.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-100/70'}`}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-slate-700">{col.stage.name}</h3>
                <Badge color="indigo">{col.count}</Badge>
              </div>
              <p className="mb-3 text-xs text-slate-500">{fmtMoney(col.total_value)}</p>
              <div className="space-y-2">
                {col.leads.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">Drop leads here</p>}
                {col.leads.map((l) => (
                  <div key={l.id} draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(l.id))}
                    onClick={() => navigate(`/leads/${l.id}`)}
                    className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-card transition hover:border-brand-200 hover:shadow-md active:cursor-grabbing">
                    <p className="text-sm font-medium">{l.name}</p>
                    {l.company && <p className="text-xs text-slate-500">{l.company}</p>}
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{fmtMoney(l.estimated_value)}</span>
                      <select aria-label={`Move ${l.name}`} className="w-auto py-0.5 text-xs" value={col.stage.id}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => move.mutate({ leadId: l.id, stageId: Number(e.target.value) })}>
                        {data.map((c) => <option key={c.stage.id} value={c.stage.id}>{c.stage.name}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {admin && <StageAdmin onClose={() => setAdmin(false)} />}
    </div>
  )
}
