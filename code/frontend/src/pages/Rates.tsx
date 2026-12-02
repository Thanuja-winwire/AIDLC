import { useState } from 'react'
import { api } from '../api/client'
import { Button, Card, ErrorBanner, Field, Input, PageHeader, Spinner, useAsync } from '../components/ui'
import { titleCase } from '../lib/format'
import type { Rate } from '../types'

export default function Rates() {
  const { data, loading, error, reload } = useAsync(() => api.listRates(), [])
  return (
    <div>
      <PageHeader title="Hourly rates" subtitle="Flat hourly rate per vehicle type. Fees round up to the next full hour, minimum one hour." />
      {loading && !data ? (
        <Spinner />
      ) : error ? (
        <ErrorBanner message={error} onRetry={reload} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {data?.map((r) => <RateCard key={r.vehicle_type} rate={r} onSaved={reload} />)}
        </div>
      )}
    </div>
  )
}

function RateCard({ rate, onSaved }: { rate: Rate; onSaved: () => void }) {
  const [value, setValue] = useState(Number(rate.hourly_rate).toFixed(2))
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save() {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      await api.setRate(rate.vehicle_type, value)
      setSaved(true)
      onSaved()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="space-y-3 p-5">
      <h2>{titleCase(rate.vehicle_type)}</h2>
      {error && <ErrorBanner message={error} />}
      <Field label="Rate per hour ($)">
        <Input data-testid={`rate-${rate.vehicle_type}`} type="number" min={0} step="0.01" value={value} onChange={(e) => { setValue(e.target.value); setSaved(false) }} />
      </Field>
      <div className="flex items-center gap-3">
        <Button onClick={save} loading={busy}>Save rate</Button>
        {saved && <span className="text-xs font-medium text-emerald-600">Saved</span>}
      </div>
    </Card>
  )
}
