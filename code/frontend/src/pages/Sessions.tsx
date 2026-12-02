import { LogIn, LogOut, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { formatDateTime, formatDuration, formatMoney, statusTone, titleCase } from '../lib/format'
import type { ParkingSession, PaymentMethod } from '../types'

type Filter = 'all' | 'active' | 'unpaid'

export default function Sessions() {
  const { hasRole } = useAuth()
  const staff = hasRole('admin', 'attendant')
  const [filter, setFilter] = useState<Filter>('all')
  const list = useAsync(
    () => api.listSessions(filter === 'active' ? { active: true } : filter === 'unpaid' ? { unpaid: true } : undefined),
    [filter],
  )
  const [entry, setEntry] = useState(false)
  const [paying, setPaying] = useState<ParkingSession | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function exit(s: ParkingSession) {
    setActionError(null)
    try {
      await api.recordExit(s.id)
      void list.reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  const tabs: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' }, { key: 'active', label: 'Currently parked' }, { key: 'unpaid', label: 'Unpaid' },
  ]

  return (
    <div>
      <PageHeader
        title="Parking sessions"
        subtitle={staff ? 'Record entries, exits and payments.' : 'Your parking history and fees.'}
        actions={staff ? <Button onClick={() => setEntry(true)} data-testid="record-entry"><LogIn className="h-4 w-4" /> Record entry</Button> : undefined}
      />
      <div className="mb-4 inline-flex rounded-lg bg-slate-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${filter === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      <Card>
        {list.loading && !list.data ? (
          <Spinner />
        ) : list.error ? (
          <div className="p-4"><ErrorBanner message={list.error} onRetry={list.reload} /></div>
        ) : !list.data || list.data.length === 0 ? (
          <EmptyState title="No sessions to show" hint={staff ? 'Record a vehicle entry to start a session.' : 'Your parking sessions will appear here.'} />
        ) : (
          <Table headers={['Vehicle', 'Slot', 'Entry', 'Exit', 'Duration', 'Fee', 'Payment', '']}>
            {list.data.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{s.plate_number}</Td>
                <Td>{s.slot_number}</Td>
                <Td>{formatDateTime(s.entry_time)}</Td>
                <Td>{s.exit_time ? formatDateTime(s.exit_time) : <Badge tone="blue">Parked</Badge>}</Td>
                <Td>{formatDuration(s.entry_time, s.exit_time)}</Td>
                <Td>{formatMoney(s.fee_amount)}</Td>
                <Td>{s.exit_time ? <Badge tone={statusTone(s.payment_status)}>{titleCase(s.payment_status)}</Badge> : '-'}</Td>
                <Td>
                  {staff && (
                    <div className="flex justify-end gap-2">
                      {!s.exit_time && <Button size="sm" variant="secondary" onClick={() => exit(s)}><LogOut className="h-3.5 w-3.5" /> Exit</Button>}
                      {s.exit_time && s.payment_status === 'unpaid' && <Button size="sm" onClick={() => setPaying(s)}><Wallet className="h-3.5 w-3.5" /> Pay</Button>}
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {entry && <EntryForm onClose={() => setEntry(false)} onDone={() => { setEntry(false); void list.reload() }} />}
      {paying && <PayForm session={paying} onClose={() => setPaying(null)} onDone={() => { setPaying(null); void list.reload() }} />}
    </div>
  )
}

function EntryForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const vehicles = useAsync(() => api.listVehicles(), [])
  const slots = useAsync(() => api.listSlots(), [])
  const reservations = useAsync(() => api.listReservations({ status: 'active' }), [])
  const areas = useAsync(() => api.listAreas(), [])
  const [vehicleId, setVehicleId] = useState<number | ''>('')
  const [slotId, setSlotId] = useState<number | ''>('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const vehicle = vehicles.data?.find((v) => v.id === vehicleId)
  const reserved = reservations.data?.find((r) => r.vehicle_id === vehicleId)
  const areaName = (id: number) => areas.data?.find((a) => a.id === id)?.name ?? `Area ${id}`
  const eligible = slots.data?.filter((s) => s.status === 'available' && (!vehicle || s.vehicle_type === vehicle.vehicle_type)) ?? []
  const reservedSlot = reserved ? slots.data?.find((s) => s.id === reserved.slot_id) : undefined

  function pickVehicle(id: number | '') {
    setVehicleId(id)
    const r = reservations.data?.find((x) => x.vehicle_id === id)
    setSlotId(r ? r.slot_id : '')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!vehicleId || !slotId) return
    setBusy(true)
    setError(null)
    try {
      await api.recordEntry({ vehicle_id: Number(vehicleId), slot_id: Number(slotId) })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Record entry" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Vehicle">
          <Select data-testid="entry-vehicle" value={vehicleId} onChange={(e) => pickVehicle(e.target.value ? Number(e.target.value) : '')} required>
            <option value="">Select vehicle...</option>
            {vehicles.data?.map((v) => <option key={v.id} value={v.id}>{v.plate_number} ({titleCase(v.vehicle_type)})</option>)}
          </Select>
        </Field>
        {reserved && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            This vehicle has an active reservation. It must enter reserved slot <strong>{reserved.slot_number}</strong>.
          </div>
        )}
        <Field label="Slot">
          <Select data-testid="entry-slot" value={slotId} onChange={(e) => setSlotId(e.target.value ? Number(e.target.value) : '')} required disabled={!vehicle}>
            <option value="">Select slot...</option>
            {reservedSlot && !eligible.some((s) => s.id === reservedSlot.id) && (
              <option value={reservedSlot.id}>{areaName(reservedSlot.area_id)} - {reservedSlot.number} (reserved)</option>
            )}
            {eligible.map((s) => <option key={s.id} value={s.id}>{areaName(s.area_id)} - {s.number}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} data-testid="entry-submit">Record entry</Button>
        </div>
      </form>
    </Modal>
  )
}

export function PayForm({ session, onClose, onDone }: { session: ParkingSession; onClose: () => void; onDone: () => void }) {
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amount, setAmount] = useState(Number(session.outstanding || session.fee_amount || 0).toFixed(2))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.paySession(session.id, { amount, method })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={`Record payment - ${session.plate_number}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <p className="text-slate-600">Fee due: <strong className="text-slate-900">{formatMoney(session.fee_amount)}</strong>. The amount must match the fee exactly.</p>
        <Field label="Amount ($)"><Input data-testid="pay-amount" type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /></Field>
        <Field label="Method">
          <Select data-testid="pay-method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} data-testid="pay-submit">Record payment</Button>
        </div>
      </form>
    </Modal>
  )
}
