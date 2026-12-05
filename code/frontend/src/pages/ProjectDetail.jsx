import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, money } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useResource } from '../hooks/useResource'
import { Button, Card, EmptyState, ErrorBanner, Field, Loading, PageHeader, StatusBadge } from '../components/ui'

function ProposalForm({ projectId, onDone }) {
  const [form, setForm] = useState({ cover_letter: '', bid_amount: '', estimated_days: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post(`/api/projects/${projectId}/proposals`, { cover_letter: form.cover_letter, bid_amount: Number(form.bid_amount), estimated_days: Number(form.estimated_days) })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card title="Submit a proposal">
      <form onSubmit={submit} className="space-y-4">
        <ErrorBanner message={error} />
        <Field label="Cover letter"><textarea className="input min-h-28" required value={form.cover_letter} onChange={set('cover_letter')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bid (USD)"><input className="input" type="number" min="0.01" step="0.01" required value={form.bid_amount} onChange={set('bid_amount')} /></Field>
          <Field label="Estimated days"><input className="input" type="number" min="1" required value={form.estimated_days} onChange={set('estimated_days')} /></Field>
        </div>
        <Button type="submit" loading={busy}>Send proposal</Button>
      </form>
    </Card>
  )
}

function ProposalList({ projectId, canDecide, onChange }) {
  const { data, loading, error, reload } = useResource(`/api/projects/${projectId}/proposals`)
  const navigate = useNavigate()
  const [err, setErr] = useState('')
  const act = async (id, action) => {
    setErr('')
    try {
      const res = await api.post(`/api/proposals/${id}/${action}`)
      if (action === 'accept') navigate(`/contracts/${res.id}`)
      else { reload(); onChange() }
    } catch (e) {
      setErr(e.message)
    }
  }
  return (
    <Card title="Proposals">
      {loading && <Loading />}
      <ErrorBanner message={error || err} onRetry={reload} />
      {data && data.length === 0 && <EmptyState icon="✉️" title="No proposals yet" message="Freelancers' proposals will appear here." />}
      <div className="space-y-4">
        {data?.map((p) => (
          <div key={p.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold">{p.freelancer_name}</div>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500">{money(p.bid_amount)} · {p.estimated_days} days</div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{p.cover_letter}</p>
            {canDecide && p.status === 'pending' && (
              <div className="mt-3 flex gap-2">
                <Button onClick={() => act(p.id, 'accept')}>Accept</Button>
                <Button variant="secondary" onClick={() => act(p.id, 'reject')}>Reject</Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: p, loading, error, reload } = useResource(`/api/projects/${id}`)
  const [err, setErr] = useState('')

  const act = async (action) => {
    setErr('')
    try { await api.post(`/api/projects/${id}/${action}`); reload() } catch (e) { setErr(e.message) }
  }

  if (loading) return <Loading />
  if (error) return <ErrorBanner message={error} onRetry={reload} />
  if (!p) return null
  const isOwner = user.role === 'client' && p.client_id === user.id

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={`Posted by ${p.client_name}`}
        action={isOwner && (
          <div className="flex gap-2">
            {['draft', 'published'].includes(p.status) && <Link to={`/projects/${p.id}/edit`}><Button variant="secondary">Edit</Button></Link>}
            {p.status === 'draft' && <Button onClick={() => act('publish')}>Publish</Button>}
            {['draft', 'published'].includes(p.status) && <Button variant="danger" onClick={() => act('close')}>Close</Button>}
          </div>
        )}
      />
      <ErrorBanner message={err} />
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Description"><p className="whitespace-pre-wrap text-sm text-slate-700">{p.description}</p></Card>
          <Card title="Requirements">
            {p.requirements.length === 0 ? <p className="text-sm text-slate-500">No requirements listed yet.</p> : (
              <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">{p.requirements.map((r) => <li key={r.id}>{r.text}</li>)}</ul>
            )}
          </Card>
          {isOwner && <ProposalList projectId={p.id} canDecide={p.status === 'published'} onChange={reload} />}
          {user.role === 'freelancer' && !p.my_proposal_status && p.status === 'published' && <ProposalForm projectId={p.id} onDone={reload} />}
          {user.role === 'freelancer' && p.my_proposal_status && (
            <Card title="Your proposal"><div className="flex items-center gap-2 text-sm">Status: <StatusBadge status={p.my_proposal_status} /> <Link className="text-brand-700 underline" to="/proposals">Manage</Link></div></Card>
          )}
        </div>
        <Card title="Summary">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd><StatusBadge status={p.status} /></dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Budget</dt><dd className="font-semibold">{money(p.budget)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Deadline</dt><dd>{p.deadline || '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Proposals</dt><dd>{p.proposal_count}</dd></div>
          </dl>
        </Card>
      </div>
    </>
  )
}
