import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { statusTone, titleCase } from '../lib/format'
import { VEHICLE_TYPES, type Area, type Slot, type VehicleType } from '../types'

export default function Areas() {
  const areas = useAsync(() => api.listAreas(), [])
  const [selected, setSelected] = useState<number | null>(null)
  const [areaModal, setAreaModal] = useState<Area | 'new' | null>(null)
  const [slotModal, setSlotModal] = useState<Slot | 'new' | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const activeId = selected ?? areas.data?.[0]?.id ?? null
  const slots = useAsync(() => (activeId ? api.listSlots({ area_id: activeId }) : Promise.resolve([] as Slot[])), [activeId])
  const activeArea = areas.data?.find((a) => a.id === activeId)

  async function run(fn: () => Promise<unknown>) {
    setActionError(null)
    try {
      await fn()
      void areas.reload()
      void slots.reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader
        title="Areas & slots"
        subtitle="Define parking areas and the slots inside them."
        actions={<Button onClick={() => setAreaModal('new')} data-testid="new-area"><Plus className="h-4 w-4" /> New area</Button>}
      />
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      {areas.loading && !areas.data ? (
        <Spinner />
      ) : areas.error ? (
        <ErrorBanner message={areas.error} onRetry={areas.reload} />
      ) : !areas.data || areas.data.length === 0 ? (
        <Card><EmptyState title="No parking areas yet" hint="Create your first area, then add slots to it." /></Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            {areas.data.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelected(a.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${a.id === activeId ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">{a.name}</span>
                  <Badge>{a.slot_count}/{a.capacity} slots</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">{a.location || 'No location set'}</p>
              </button>
            ))}
          </div>
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2>{activeArea?.name}</h2>
              <div className="flex gap-2">
                {activeArea && <Button size="sm" variant="secondary" onClick={() => setAreaModal(activeArea)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>}
                {activeArea && <Button size="sm" variant="secondary" onClick={() => confirm('Delete this area?') && run(() => api.deleteArea(activeArea.id).then(() => setSelected(null)))}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>}
                <Button size="sm" onClick={() => setSlotModal('new')} data-testid="new-slot"><Plus className="h-3.5 w-3.5" /> Add slot</Button>
              </div>
            </div>
            {slots.loading && !slots.data ? (
              <Spinner />
            ) : slots.error ? (
              <div className="p-4"><ErrorBanner message={slots.error} onRetry={slots.reload} /></div>
            ) : !slots.data || slots.data.length === 0 ? (
              <EmptyState title="No slots in this area" hint="Add slots so vehicles can be parked and reserved." />
            ) : (
              <Table headers={['Slot', 'Type', 'Status', '']}>
                {slots.data.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <Td className="font-medium text-slate-900">{s.number}</Td>
                    <Td>{titleCase(s.vehicle_type)}</Td>
                    <Td><Badge tone={statusTone(s.status)}>{titleCase(s.status)}</Badge></Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        {(s.status === 'available' || s.status === 'out_of_service') && (
                          <Button size="sm" variant="secondary" onClick={() => run(() => api.updateSlot(s.id, { out_of_service: s.status === 'available' }))}>
                            {s.status === 'available' ? 'Take out of service' : 'Return to service'}
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setSlotModal(s)} aria-label="Edit slot"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => confirm(`Delete slot ${s.number}?`) && run(() => api.deleteSlot(s.id))} aria-label="Delete slot"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </div>
      )}
      {areaModal && <AreaForm area={areaModal === 'new' ? null : areaModal} onClose={() => setAreaModal(null)} onDone={() => { setAreaModal(null); void areas.reload() }} />}
      {slotModal && activeId && (
        <SlotForm areaId={activeId} slot={slotModal === 'new' ? null : slotModal} onClose={() => setSlotModal(null)} onDone={() => { setSlotModal(null); void slots.reload(); void areas.reload() }} />
      )}
    </div>
  )
}

function AreaForm({ area, onClose, onDone }: { area: Area | null; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState(area?.name ?? '')
  const [location, setLocation] = useState(area?.location ?? '')
  const [capacity, setCapacity] = useState(String(area?.capacity ?? 10))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const body = { name: name.trim(), location: location.trim(), capacity: Number(capacity) }
    try {
      if (area) await api.updateArea(area.id, body)
      else await api.createArea(body)
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={area ? 'Edit area' : 'New area'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Name"><Input data-testid="area-name" value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="Location"><Input value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
        <Field label="Capacity" hint="Maximum number of slots"><Input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} required /></Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>{area ? 'Save' : 'Create area'}</Button>
        </div>
      </form>
    </Modal>
  )
}

function SlotForm({ areaId, slot, onClose, onDone }: { areaId: number; slot: Slot | null; onClose: () => void; onDone: () => void }) {
  const [number, setNumber] = useState(slot?.number ?? '')
  const [type, setType] = useState<VehicleType>(slot?.vehicle_type ?? 'car')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (slot) await api.updateSlot(slot.id, { number: number.trim(), vehicle_type: type })
      else await api.createSlot({ area_id: areaId, number: number.trim(), vehicle_type: type })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={slot ? 'Edit slot' : 'Add slot'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <Field label="Slot number"><Input data-testid="slot-number" value={number} onChange={(e) => setNumber(e.target.value)} required /></Field>
        <Field label="Vehicle type">
          <Select value={type} onChange={(e) => setType(e.target.value as VehicleType)}>
            {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>{slot ? 'Save' : 'Add slot'}</Button>
        </div>
      </form>
    </Modal>
  )
}
