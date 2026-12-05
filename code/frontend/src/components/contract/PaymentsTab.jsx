import { useState } from 'react'
import { api, money } from '../../api/client'
import { useResource } from '../../hooks/useResource'
import { Button, Card, EmptyState, ErrorBanner, Field, Loading, Stat, StatusBadge } from '../ui'

function PaymentForm({ milestones, onDone }) {
  const open = milestones.filter((m) => true)
  const [form, setForm] = useState({ milestone_id: open[0]?.id || '', amount: '', paid_on: '', method_note: '', status: 'paid' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post(`/api/milestones/${form.milestone_id}/payments`, { amount: Number(form.amount), paid_on: form.paid_on || null, method_note: form.method_note || null, status: form.status })
      setForm({ ...form, amount: '', method_note: '' })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="mb-6 space-y-4 rounded-lg bg-slate-50 p-4">
      <h4 className="text-sm font-semibold">Record a payment</h4>
      <p className="text-xs text-slate-500">Payments are recorded for tracking only. No money is moved by this platform.</p>
      <ErrorBanner message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Milestone">
          <select className="input" required value={form.milestone_id} onChange={set('milestone_id')}>
            {open.map((m) => <option key={m.id} value={m.id}>{m.title} ({money(m.amount)})</option>)}
          </select>
        </Field>
        <Field label="Amount (USD)"><input className="input" type="number" min="0.01" step="0.01" required value={form.amount} onChange={set('amount')} /></Field>
        <Field label="Date paid"><input className="input" type="date" value={form.paid_on} onChange={set('paid_on')} /></Field>
        <Field label="Status">
          <select className="input" value={form.status} onChange={set('status')}>
            <option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option>
          </select>
        </Field>
      </div>
      <Field label="Method / note (optional)"><input className="input" maxLength={200} value={form.method_note} onChange={set('method_note')} /></Field>
      <Button type="submit" loading={busy}>Record payment</Button>
    </form>
  )
}

export default function PaymentsTab({ contract, milestones, user, onChange }) {
  const { data, loading, error, reload } = useResource(`/api/contracts/${contract.id}/payments`)
  const canRecord = (user.role === 'admin' || (user.role === 'client' && contract.client_id === user.id)) && contract.status !== 'cancelled' && milestones.data?.length > 0
  const changed = () => { reload(); onChange() }

  return (
    <div className="space-y-5">
      {loading && !data && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Contract amount" value={money(data.contract_amount)} tone="slate" />
          <Stat label="Total paid" value={money(data.total_paid)} tone="green" />
          <Stat label="Remaining" value={money(data.contract_amount - data.total_paid)} tone="amber" />
        </div>
      )}
      <Card title="Payments">
        {canRecord && <PaymentForm milestones={milestones.data} onDone={changed} />}
        {data && data.payments.length === 0 && <EmptyState icon="💳" title="No payments recorded" message="Recorded payments for this contract will appear here." />}
        {data && data.payments.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="py-2">Date</th><th className="py-2">Milestone</th><th className="py-2">Note</th><th className="py-2">Amount</th><th className="py-2">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5">{p.paid_on}</td>
                  <td className="py-2.5">{p.milestone_title}</td>
                  <td className="py-2.5 text-slate-500">{p.method_note || '—'}</td>
                  <td className="py-2.5 font-medium">{money(p.amount)}</td>
                  <td className="py-2.5"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
