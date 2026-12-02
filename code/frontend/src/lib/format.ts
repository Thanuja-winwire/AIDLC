import type { PaymentStatus, ReservationStatus, SlotStatus, ViolationStatus } from '../types'

/** Format a decimal string/number as currency. */
export function formatMoney(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '-'
  const n = Number(value)
  if (Number.isNaN(n)) return '-'
  return `$${n.toFixed(2)}`
}

/** Backend datetimes are naive UTC; treat them as UTC when parsing. */
export function parseServerDate(value: string): Date {
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value)
  return new Date(hasZone ? value : `${value}Z`)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  const d = parseServerDate(value)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/** Human readable duration between two server datetimes (end defaults to now). */
export function formatDuration(start: string, end?: string | null): string {
  const s = parseServerDate(start).getTime()
  const e = end ? parseServerDate(end).getTime() : Date.now()
  const mins = Math.max(0, Math.floor((e - s) / 60000))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

/** Convert a datetime-local input value (local time) to an ISO UTC string. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString()
}

/** Current local time formatted for a datetime-local input, with an optional hour offset. */
export function localInputNow(offsetHours = 0): string {
  const d = new Date(Date.now() + offsetHours * 3600_000)
  d.setSeconds(0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** "wrong_slot" -> "Wrong slot" */
export function titleCase(value: string): string {
  const s = value.replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'slate'

export function statusTone(status: SlotStatus | ReservationStatus | PaymentStatus | ViolationStatus): Tone {
  switch (status) {
    case 'available':
    case 'paid':
    case 'completed':
      return 'green'
    case 'reserved':
    case 'active':
    case 'open':
      return 'amber'
    case 'occupied':
      return 'blue'
    case 'unpaid':
    case 'out_of_service':
      return 'red'
    default:
      return 'slate'
  }
}
