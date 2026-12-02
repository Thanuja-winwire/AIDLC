import { useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Badge, Card, EmptyState, ErrorBanner, PageHeader, Select, Spinner, StatCard, useAsync } from '../components/ui'
import { statusTone, titleCase } from '../lib/format'
import type { Occupancy as OccupancyRow } from '../types'

function Bar({ o }: { o: OccupancyRow }) {
  const pct = (n: number) => (o.total ? (n / o.total) * 100 : 0)
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden>
      <div className="bg-sky-500" style={{ width: `${pct(o.occupied)}%` }} />
      <div className="bg-amber-400" style={{ width: `${pct(o.reserved)}%` }} />
      <div className="bg-slate-400" style={{ width: `${pct(o.out_of_service)}%` }} />
    </div>
  )
}

export default function Occupancy() {
  const { hasRole } = useAuth()
  const staff = hasRole('admin', 'attendant')
  const areas = useAsync(() => api.listAreas(), [])
  const report = useAsync(() => (staff ? api.occupancy() : Promise.resolve(null)), [staff])
  const [areaId, setAreaId] = useState<number | ''>('')
  const slots = useAsync(() => api.listSlots(areaId ? { area_id: areaId } : undefined), [areaId])

  const totals = report.data?.reduce(
    (a, o) => ({ total: a.total + o.total, occupied: a.occupied + o.occupied, reserved: a.reserved + o.reserved, available: a.available + o.available }),
    { total: 0, occupied: 0, reserved: 0, available: 0 },
  )

  return (
    <div>
      <PageHeader title="Occupancy" subtitle="Live slot availability across parking areas." />
      {staff && totals && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total slots" value={totals.total} />
          <StatCard label="Available" value={totals.available} tone="green" />
          <StatCard label="Occupied" value={totals.occupied} tone="blue" />
          <StatCard label="Reserved" value={totals.reserved} tone="amber" />
        </div>
      )}
      {staff && report.data && report.data.length > 0 && (
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          {report.data.map((o) => (
            <Card key={o.area_id} className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-slate-900">{o.area_name}</span>
                <span className="text-sm font-semibold text-slate-700">{o.occupancy_pct.toFixed(0)}%</span>
              </div>
              <Bar o={o} />
              <p className="mt-2 text-xs text-slate-500">
                {o.available} available · {o.occupied} occupied · {o.reserved} reserved · {o.out_of_service} out of service
              </p>
            </Card>
          ))}
        </div>
      )}
      <div className="mb-3 flex items-center justify-between">
        <h2>Slots</h2>
        <div className="w-52">
          <Select value={areaId} onChange={(e) => setAreaId(e.target.value ? Number(e.target.value) : '')} aria-label="Filter by area">
            <option value="">All areas</option>
            {areas.data?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        </div>
      </div>
      {slots.loading && !slots.data ? (
        <Spinner />
      ) : slots.error ? (
        <ErrorBanner message={slots.error} onRetry={slots.reload} />
      ) : !slots.data || slots.data.length === 0 ? (
        <Card><EmptyState title="No slots found" hint="Slots appear here once an admin adds them to an area." /></Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="slot-grid">
          {slots.data.map((s) => (
            <Card key={s.id} className="p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{s.number}</span>
                <Badge tone={statusTone(s.status)}>{titleCase(s.status)}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">{titleCase(s.vehicle_type)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
