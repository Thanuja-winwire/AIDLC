import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { formatDateTime, localInputNow, localInputToIso, statusTone, titleCase } from '../lib/format'
import type { Reservation } from '../types'

export default function Reservations() {
  const list = useAsync(() => api.listReservations(), [])
  const [open, setOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function cancel(r: Reservation) {
    if (!confirm(`Cancel reservation for slot ${r.slot_number}?`)) return
    setActionError(null)
    try {
      await api.cancelReservation(r.id)
      void list.reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader
        title="Reservations"
        subtitle="Reserve a specific slot for a vehicle. Reservations expire 15 minutes after the start time."
        actions={<Button onClick={() => setOpen(true)} data-testid="new-reservation"><Plus className="h-4 w-4" /> New reservation</Button>}
      />
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      <Card>
        {list.loading && !list.data ? (
          <Spinner />
        ) : list.error ? (
          <div className="p-4"><ErrorBanner message={list.error} onRetry={list.reload} /></div>
        ) : !list.data || list.data.length === 0 ? (
          <EmptyState title="No reservations yet" hint="Create a reservation to guarantee a slot." />
        ) : (
          <Table headers={['Slot', 'Vehicle', 'Start', 'End', 'Status', '']}>
            {list.data.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{r.slot_number}</Td>
                <Td>{r.plate_number}</Td>
                <Td>{formatDateTime(r.start_time)}</Td>
                <Td>{formatDateTime(r.end_time)}</Td>
                <Td><Badge tone={statusTone(r.status)}>{titleCase(r.status)}</Badge></Td>
                <Td>
                  <div className="flex justify-end">
                    {r.status === 'active' && <Button size="sm" variant="secondary" onClick={() => cancel(r)}>Cancel</Button>}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {open && <ReservationForm onClose={() => setOpen(false)} onDone={() => { setOpen(false); void list.reload() }} />}
    </div>
  )
}

function ReservationForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const vehicles = useAsync(() => api.listVehicles(), [])
  const slots = useAsync(() => api.listSlots(), [])
  const areas = useAsync(() => api.listAreas(), [])
  const [vehicleId, setVehicleId] = useState<number | ''>('')
  const [slotId, setSlotId] = useState<number | ''>('')
  const [start, setStart] = useState(localInputNow(1))
  const [end, setEnd] = useState(localInputNow(3))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const vehicle = vehicles.data?.find((v) => v.id === vehicleId)
  // Slot type must match the vehicle type exactly.
  const eligible = slots.data?.filter((s) => s.status !== 'out_of_service' && (!vehicle || s.vehicle_type === vehicle.vehicle_type)) ?? []
  const areaName = (id: number) => areas.data?.find((a) => a.id === id)?.name ?? `Area ${id}`

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!vehicleId || !slotId) return
    if (new Date(end) <= new Date(start)) return setError('End time must be after the start time.')
    setBusy(true)
    setError(null)
    try {
      await api.createReservation({ vehicle_id: Number(vehicleId), slot_id: Number(slotId), start_time: localInputToIso(start), end_time: localInputToIso(end) })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="New reservation" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Vehicle">
          <Select data-testid="res-vehicle" value={vehicleId} onChange={(e) => { setVehicleId(e.target.value ? Number(e.target.value) : ''); setSlotId('') }} required>
            <option value="">Select vehicle...</option>
            {vehicles.data?.map((v) => <option key={v.id} value={v.id}>{v.plate_number} ({titleCase(v.vehicle_type)})</option>)}
          </Select>
        </Field>
        <Field label="Slot" hint={vehicle ? `Showing ${vehicle.vehicle_type} slots` : 'Choose a vehicle first'}>
          <Select data-testid="res-slot" value={slotId} onChange={(e) => setSlotId(e.target.value ? Number(e.target.value) : '')} required disabled={!vehicle}>
            <option value="">Select slot...</option>
            {eligible.map((s) => <option key={s.id} value={s.id}>{areaName(s.area_id)} - {s.number}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start"><Input data-testid="res-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
          <Field label="End"><Input data-testid="res-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required /></Field>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} data-testid="res-submit">Reserve</Button>
        </div>
      </form>
    </Modal>
  )
}
