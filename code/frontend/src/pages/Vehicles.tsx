import { Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Button, Card, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Select, Spinner, Table, Td, useAsync } from '../components/ui'
import { titleCase } from '../lib/format'
import { VEHICLE_TYPES, type Vehicle, type VehicleType } from '../types'

export default function Vehicles() {
  const { user, hasRole } = useAuth()
  const staff = hasRole('admin', 'attendant')
  const [q, setQ] = useState('')
  const vehicles = useAsync(() => api.listVehicles(q.trim() ? { q: q.trim() } : undefined), [q])
  const customers = useAsync(() => (staff ? api.listUsers('customer') : Promise.resolve([])), [staff])
  const [open, setOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const ownerName = (id: number) => (id === user?.id ? 'You' : customers.data?.find((c) => c.id === id)?.full_name ?? `#${id}`)

  async function remove(v: Vehicle) {
    if (!confirm(`Remove vehicle ${v.plate_number}?`)) return
    setActionError(null)
    try {
      await api.deleteVehicle(v.id)
      void vehicles.reload()
    } catch (e) {
      setActionError((e as Error).message)
    }
  }

  return (
    <div>
      <PageHeader
        title="Vehicles"
        subtitle={staff ? 'Look up and register customer vehicles.' : 'Your registered vehicles.'}
        actions={<Button onClick={() => setOpen(true)} data-testid="new-vehicle"><Plus className="h-4 w-4" /> Add vehicle</Button>}
      />
      {staff && (
        <div className="mb-4 max-w-xs">
          <Input placeholder="Search by plate number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search vehicles" />
        </div>
      )}
      {actionError && <div className="mb-4"><ErrorBanner message={actionError} /></div>}
      <Card>
        {vehicles.loading && !vehicles.data ? (
          <Spinner />
        ) : vehicles.error ? (
          <div className="p-4"><ErrorBanner message={vehicles.error} onRetry={vehicles.reload} /></div>
        ) : !vehicles.data || vehicles.data.length === 0 ? (
          <EmptyState title="No vehicles found" hint="Register a vehicle to start parking and reserving." />
        ) : (
          <Table headers={['Plate', 'Type', 'Owner', '']}>
            {vehicles.data.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{v.plate_number}</Td>
                <Td>{titleCase(v.vehicle_type)}</Td>
                <Td>{ownerName(v.owner_id)}</Td>
                <Td>
                  <div className="flex justify-end">
                    <Button size="sm" variant="ghost" onClick={() => remove(v)} aria-label={`Remove ${v.plate_number}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {open && (
        <VehicleForm
          staff={staff}
          customers={customers.data ?? []}
          onClose={() => setOpen(false)}
          onDone={() => { setOpen(false); void vehicles.reload() }}
        />
      )}
    </div>
  )
}

function VehicleForm({ staff, customers, onClose, onDone }: { staff: boolean; customers: { id: number; full_name: string; username: string }[]; onClose: () => void; onDone: () => void }) {
  const [plate, setPlate] = useState('')
  const [type, setType] = useState<VehicleType>('car')
  const [owner, setOwner] = useState<number | ''>('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (staff && !owner) return setError('Choose the customer who owns this vehicle.')
    setBusy(true)
    setError(null)
    try {
      await api.createVehicle({ plate_number: plate.trim().toUpperCase(), vehicle_type: type, owner_id: staff ? Number(owner) : undefined })
      onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Add vehicle" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        {staff && (
          <Field label="Customer">
            <Select data-testid="vehicle-owner" value={owner} onChange={(e) => setOwner(e.target.value ? Number(e.target.value) : '')} required>
              <option value="">Select customer...</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name} ({c.username})</option>)}
            </Select>
          </Field>
        )}
        <Field label="Plate number"><Input data-testid="vehicle-plate" value={plate} onChange={(e) => setPlate(e.target.value)} required maxLength={20} /></Field>
        <Field label="Vehicle type">
          <Select value={type} onChange={(e) => setType(e.target.value as VehicleType)}>
            {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} data-testid="vehicle-submit">Add vehicle</Button>
        </div>
      </form>
    </Modal>
  )
}
