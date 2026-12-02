import { useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Button, Card, EmptyState, ErrorBanner, Field, Input, PageHeader, StatCard, Table, Td, useAsync } from '../components/ui'
import { formatMoney } from '../lib/format'
import type { RangeReportRow } from '../types'

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

export default function Reports() {
  const today = new Date()
  const weekAgo = new Date(Date.now() - 7 * 86400000)
  const [from, setFrom] = useState(isoDate(weekAgo))
  const [to, setTo] = useState(isoDate(today))
  const [rows, setRows] = useState<RangeReportRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const occupancy = useAsync(() => api.occupancy(), [])

  async function run(e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    try {
      // inclusive end date: run to the end of the chosen day
      const start = new Date(`${from}T00:00:00`).toISOString()
      const end = new Date(`${to}T23:59:59`).toISOString()
      setRows(await api.rangeReport(start, end))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const total = (k: 'entries' | 'exits' | 'violations') => rows?.reduce((s, r) => s + r[k], 0) ?? 0
  const money = (k: 'fee_revenue' | 'fine_revenue') => rows?.reduce((s, r) => s + Number(r[k]), 0) ?? 0

  return (
    <div>
      <PageHeader title="Reports" subtitle="Occupancy snapshot and revenue for a date range." />
      <h2 className="mb-3">Current occupancy</h2>
      <Card className="mb-8">
        {occupancy.error ? (
          <div className="p-4"><ErrorBanner message={occupancy.error} onRetry={occupancy.reload} /></div>
        ) : !occupancy.data || occupancy.data.length === 0 ? (
          <EmptyState title="No areas to report on" />
        ) : (
          <Table headers={['Area', 'Total', 'Occupied', 'Reserved', 'Out of service', 'Available', 'Occupancy']}>
            {occupancy.data.map((o) => (
              <tr key={o.area_id}>
                <Td className="font-medium text-slate-900">{o.area_name}</Td>
                <Td>{o.total}</Td><Td>{o.occupied}</Td><Td>{o.reserved}</Td><Td>{o.out_of_service}</Td><Td>{o.available}</Td>
                <Td>{o.occupancy_pct.toFixed(1)}%</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <h2 className="mb-3">Activity and revenue</h2>
      <form onSubmit={run} className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="From"><Input data-testid="report-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} required /></Field>
        <Field label="To"><Input data-testid="report-to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} required /></Field>
        <Button type="submit" loading={busy} data-testid="report-run">Run report</Button>
      </form>
      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
      {rows && (
        <>
          <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Entries" value={total('entries')} />
            <StatCard label="Exits" value={total('exits')} />
            <StatCard label="Fee revenue" value={formatMoney(money('fee_revenue'))} tone="green" />
            <StatCard label="Fine revenue" value={formatMoney(money('fine_revenue'))} tone="green" />
            <StatCard label="Violations" value={total('violations')} tone="amber" />
          </div>
          <Card>
            {rows.length === 0 ? (
              <EmptyState title="No data for this range" />
            ) : (
              <Table headers={['Area', 'Entries', 'Exits', 'Fee revenue', 'Fine revenue', 'Violations']}>
                {rows.map((r) => (
                  <tr key={r.area_id}>
                    <Td className="font-medium text-slate-900">{r.area_name}</Td>
                    <Td>{r.entries}</Td><Td>{r.exits}</Td>
                    <Td>{formatMoney(r.fee_revenue)}</Td><Td>{formatMoney(r.fine_revenue)}</Td><Td>{r.violations}</Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
