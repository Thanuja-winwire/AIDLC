import { useState } from 'react'
import { api } from '../../api/client'
import { useResource } from '../../hooks/useResource'
import { Button, Card, EmptyState, ErrorBanner, Field, Loading, StatusBadge } from '../ui'

function SubmitForm({ milestoneId, onDone }) {
  const [form, setForm] = useState({ title: '', link: '', notes: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post(`/api/milestones/${milestoneId}/deliverables`, { title: form.title, link: form.link || null, notes: form.notes || null })
      setForm({ title: '', link: '', notes: '' })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4">
      <h4 className="text-sm font-semibold">Submit a deliverable</h4>
      <ErrorBanner message={error} />
      <Field label="Title"><input className="input" required value={form.title} onChange={set('title')} /></Field>
      <Field label="Link (http/https)"><input className="input" type="url" placeholder="https://…" value={form.link} onChange={set('link')} /></Field>
      <Field label="Notes"><textarea className="input" value={form.notes} onChange={set('notes')} /></Field>
      <Button type="submit" loading={busy}>Submit</Button>
    </form>
  )
}

function Row({ d, isClient, active, onChange }) {
  const [rejecting, setRejecting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const act = async (action, body) => {
    setError('')
    try { await api.post(`/api/deliverables/${d.id}/${action}`, body); setRejecting(false); onChange() } catch (e) { setError(e.message) }
  }
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-medium">{d.title}</div>
        <StatusBadge status={d.status} />
      </div>
      {d.link && <a className="mt-1 block break-all text-sm text-brand-700 underline" href={d.link} target="_blank" rel="noreferrer">{d.link}</a>}
      {d.notes && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{d.notes}</p>}
      {d.feedback && <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">Feedback: {d.feedback}</p>}
      <ErrorBanner message={error} />
      {isClient && active && d.status === 'submitted' && !rejecting && (
        <div className="mt-3 flex gap-2">
          <Button onClick={() => act('accept')}>Accept</Button>
          <Button variant="secondary" onClick={() => setRejecting(true)}>Reject</Button>
        </div>
      )}
      {rejecting && (
        <div className="mt-3 space-y-2">
          <textarea className="input" placeholder="Explain what needs to change (required)" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
          <div className="flex gap-2">
            <Button variant="danger" disabled={!feedback.trim()} onClick={() => act('reject', { feedback })}>Reject deliverable</Button>
            <Button variant="secondary" onClick={() => setRejecting(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </li>
  )
}

function MilestoneDeliverables({ milestone, user, contract, onChange }) {
  const { data, loading, error, reload } = useResource(`/api/milestones/${milestone.id}/deliverables`)
  const isClient = user.role === 'client' && contract.client_id === user.id
  const isFreelancer = user.role === 'freelancer' && contract.freelancer_id === user.id
  const active = contract.status === 'active'
  const changed = () => { reload(); onChange() }
  return (
    <Card title={milestone.title} action={<StatusBadge status={milestone.status} />}>
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && data.length === 0 && <p className="text-sm text-slate-500">Nothing submitted yet.</p>}
      <ul className="space-y-3">{data?.map((d) => <Row key={d.id} d={d} isClient={isClient} active={active} onChange={changed} />)}</ul>
      {isFreelancer && active && milestone.status !== 'completed' && <SubmitForm milestoneId={milestone.id} onDone={changed} />}
    </Card>
  )
}

export default function DeliverablesTab({ contract, milestones, user, onChange }) {
  if (milestones.loading) return <Loading />
  if (!milestones.data?.length) return <EmptyState icon="📦" title="No milestones to deliver against" message="Deliverables are submitted per milestone. The client defines milestones first." />
  return (
    <div className="space-y-5">
      {milestones.data.map((m) => <MilestoneDeliverables key={m.id} milestone={m} user={user} contract={contract} onChange={onChange} />)}
    </div>
  )
}
