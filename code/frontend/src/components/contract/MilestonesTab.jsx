import { useState } from 'react'
import { api, money } from '../../api/client'
import { Button, Card, EmptyState, ErrorBanner, Field, Loading, StatusBadge } from '../ui'

function MilestoneForm({ contractId, initial, onDone, onCancel }) {
  const [form, setForm] = useState(initial || { title: '', description: '', amount: '', due_date: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = { title: form.title, description: form.description || null, amount: Number(form.amount), due_date: form.due_date || null }
    try {
      if (initial?.id) await api.put(`/api/milestones/${initial.id}`, body)
      else await api.post(`/api/contracts/${contractId}/milestones`, body)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-brand-200 bg-brand-50/40 p-4">
      <ErrorBanner message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title"><input className="input" required maxLength={150} value={form.title} onChange={set('title')} /></Field>
        <Field label="Amount (USD)"><input className="input" type="number" min="0.01" step="0.01" required value={form.amount} onChange={set('amount')} /></Field>
        <Field label="Due date (optional)"><input className="input" type="date" value={form.due_date || ''} onChange={set('due_date')} /></Field>
        <Field label="Description (optional)"><input className="input" value={form.description || ''} onChange={set('description')} /></Field>
      </div>
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>{initial?.id ? 'Save milestone' : 'Add milestone'}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}

export default function MilestonesTab({ contract, milestones, isClient }) {
  const { data, loading, error, reload } = milestones
  const [editing, setEditing] = useState(null) // null | 'new' | milestone
  const [err, setErr] = useState('')
  const active = contract.status === 'active'
  const total = (data || []).reduce((s, m) => s + Number(m.amount), 0)

  const remove = async (m) => {
    setErr('')
    try { await api.del(`/api/milestones/${m.id}`); reload() } catch (e) { setErr(e.message) }
  }
  const done = () => { setEditing(null); reload() }

  return (
    <Card
      title="Milestones"
      action={isClient && active && !editing && <Button onClick={() => setEditing('new')}>+ Add milestone</Button>}
    >
      <p className="mb-4 text-sm text-slate-500">Allocated {money(total)} of {money(contract.amount)}</p>
      {loading && <Loading />}
      <ErrorBanner message={error || err} onRetry={reload} />
      {editing === 'new' && <div className="mb-4"><MilestoneForm contractId={contract.id} onDone={done} onCancel={() => setEditing(null)} /></div>}
      {data && data.length === 0 && !editing && <EmptyState icon="🎯" title="No milestones yet" message={isClient ? 'Break the work into milestones so progress and payments can be tracked.' : 'The client has not defined milestones yet.'} />}
      <ul className="space-y-3">
        {data?.map((m) => (
          <li key={m.id}>
            {editing?.id === m.id ? (
              <MilestoneForm contractId={contract.id} initial={m} onDone={done} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4">
                <div>
                  <div className="font-semibold">{m.title}</div>
                  {m.description && <div className="text-sm text-slate-500">{m.description}</div>}
                  <div className="mt-1 text-xs text-slate-500">{m.due_date ? `Due ${m.due_date} · ` : ''}Paid {money(m.paid_total)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{money(m.amount)}</span>
                  <StatusBadge status={m.status} />
                  {isClient && active && m.status !== 'completed' && (
                    <>
                      <Button variant="secondary" onClick={() => setEditing(m)}>Edit</Button>
                      <Button variant="ghost" onClick={() => remove(m)}>Delete</Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
