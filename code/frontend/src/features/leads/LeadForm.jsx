import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Field } from '../../components/ui.jsx'
import { createLead, updateLead, setLeadOwner } from './api.js'
import { listStages } from '../pipeline/api.js'
import { listUsers } from '../users/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function LeadForm({ lead, onClose }) {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const stages = useQuery({ queryKey: ['stages'], queryFn: listStages })
  const users = useQuery({ queryKey: ['users', 'all'], queryFn: () => listUsers({ page_size: 100 }), enabled: isAdmin && !!lead })
  const [f, setF] = useState({
    name: lead?.name || '', company: lead?.company || '', email: lead?.email || '', phone: lead?.phone || '',
    source: lead?.source || '', estimated_value: lead?.estimated_value ?? '',
  })
  const [stageId, setStageId] = useState(lead?.stage_id || '')
  const [ownerId, setOwnerId] = useState(lead?.owner_id || '')
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const m = useMutation({
    mutationFn: async () => {
      const body = { ...f, email: f.email || null, estimated_value: f.estimated_value === '' ? 0 : Number(f.estimated_value) }
      let saved
      if (lead) saved = await updateLead(lead.id, body)
      else saved = await createLead(stageId ? { ...body, stage_id: Number(stageId) } : body)
      if (lead && isAdmin && ownerId && Number(ownerId) !== lead.owner_id) await setLeadOwner(lead.id, Number(ownerId))
      return saved
    },
    onSuccess: () => {
      ['leads', 'lead', 'board'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
      onClose()
    },
    onError: (e) => setError(e.message),
  })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!f.name.trim()) return setError('Name is required')
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address')
    if (f.estimated_value !== '' && (isNaN(Number(f.estimated_value)) || Number(f.estimated_value) < 0)) return setError('Estimated value must be 0 or more')
    m.mutate()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Name *"><input value={f.name} onChange={set('name')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company"><input value={f.company} onChange={set('company')} /></Field>
        <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field>
      </div>
      <Field label="Email"><input value={f.email} onChange={set('email')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Source"><input value={f.source} onChange={set('source')} placeholder="Referral, website…" /></Field>
        <Field label="Estimated value"><input type="number" min="0" value={f.estimated_value} onChange={set('estimated_value')} /></Field>
      </div>
      {!lead && (
        <Field label="Initial stage">
          <select value={stageId} onChange={(e) => setStageId(e.target.value)}>
            <option value="">Default (first stage)</option>
            {(stages.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
      )}
      {isAdmin && lead && (
        <Field label="Owner">
          <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
            {(users.data?.items || []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? 'Saving…' : 'Save lead'}</Button>
      </div>
    </form>
  )
}
