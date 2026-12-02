import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { formatDateTime, formatMoney, statusTone, titleCase } from '../lib/format'
import { VIOLATION_TYPES, type PaymentMethod, type Violation, type ViolationType } from '../types'

export default function Violations() {
  const { hasRole } = useAuth()
  const staff = hasRole('admin', 'attendant')
  const admin = hasRole('admin')
  const list = useAsync(() => api.listViolations(), [])
  const [logging, setLogging] = useState(false)
  const [paying, setPaying] = useState<Violation | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function waive(v: Violation) {
    if (!confirm(`Waive the ${formatMoney(v.fine_amount)} fine for ${v.plate_number}?`)) return
    setActionError(null)
    try {
      await api.waiveViolation(v.id)
      void list.reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader
        title="Violations"
        subtitle={staff ? 'Log violations and settle fines.' : 'Violations recorded against your vehicles.'}
        actions={staff ? <Button onClick={() => setLogging(true)} data-testid="log-violation"><Plus className="h-4 w-4" /> Log violation</Button> : undefined}
      />
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      <Card>
        {list.loading && !list.data ? (
          <Spinner />
        ) : list.error ? (
          <div className="p-4"><ErrorBanner message={list.error} onRetry={list.reload} /></div>
        ) : !list.data || list.data.length === 0 ? (
          <EmptyState title="No violations" hint={staff ? 'Logged violations will appear here.' : 'Good news - there is nothing recorded against your vehicles.'} />
        ) : (
          <Table headers={['Vehicle', 'Type', 'Notes', 'Fine', 'Status', 'Logged', '']}>
            {list.data.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{v.plate_number}</Td>
                <Td>{titleCase(v.type)}</Td>
                <Td className="max-w-xs truncate">{v.notes || '-'}</Td>
                <Td>{formatMoney(v.fine_amount)}</Td>
                <Td><Badge tone={statusTone(v.status)}>{titleCase(v.status)}</Badge></Td>
                <Td>{formatDateTime(v.logged_at)}</Td>
                <Td>
                  {staff && v.status === 'open' && (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" onClick={() => setPaying(v)}>Pay</Button>
                      {admin && <Button size="sm" variant="secondary" onClick={() => waive(v)}>Waive</Button>}
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {logging && <LogForm onClose={() => setLogging(false)} onDone={() => { setLogging(false); void list.reload() }} />}
      {paying && <PayViolation violation={paying} onClose={() => setPaying(null)} onDone={() => { setPaying(null); void list.reload() }} />}
    </div>
  )
}

function LogForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const vehicles = useAsync(() => api.listVehicles(), [])
  const [vehicleId, setVehicleId] = useState<number | ''>('')
  const [type, setType] = useState<ViolationType>('overstay')
  const [fine, setFine] = useState('20.00')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!vehicleId) return
    setBusy(true)
    setError(null)
    try {
      await api.logViolation({ vehicle_id: Number(vehicleId), type, notes: notes.trim(), fine_amount: fine })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Log violation" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Vehicle">
          <Select data-testid="viol-vehicle" value={vehicleId} onChange={(e) => setVehicleId(e.target.value ? Number(e.target.value) : '')} required>
            <option value="">Select vehicle...</option>
            {vehicles.data?.map((v) => <option key={v.id} value={v.id}>{v.plate_number}</option>)}
          </Select>
        </Field>
        <Field label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value as ViolationType)}>
            {VIOLATION_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </Select>
        </Field>
        <Field label="Fine ($)"><Input data-testid="viol-fine" type="number" min="0" step="0.01" value={fine} onChange={(e) => setFine(e.target.value)} required /></Field>
        <Field label="Notes"><Input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} /></Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} data-testid="viol-submit">Log violation</Button>
        </div>
      </form>
    </Modal>
  )
}

function PayViolation({ violation, onClose, onDone }: { violation: Violation; onClose: () => void; onDone: () => void }) {
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amount, setAmount] = useState(Number(violation.fine_amount).toFixed(2))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.payViolation(violation.id, { amount, method })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={`Settle fine - ${violation.plate_number}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <p className="text-slate-600">Fine due: <strong className="text-slate-900">{formatMoney(violation.fine_amount)}</strong>. The amount must match exactly.</p>
        <Field label="Amount ($)"><Input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /></Field>
        <Field label="Method">
          <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>Record payment</Button>
        </div>
      </form>
    </Modal>
  )
}
