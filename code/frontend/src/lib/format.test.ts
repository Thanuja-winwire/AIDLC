import { describe, expect, it } from 'vitest'
import { formatDuration, formatMoney, localInputToIso, parseServerDate, statusTone, titleCase } from './format'

describe('formatMoney', () => {
  it('formats decimals as currency', () => {
    expect(formatMoney('4.5')).toBe('$4.50')
    expect(formatMoney(0)).toBe('$0.00')
  })
  it('returns a dash for missing values', () => {
    expect(formatMoney(null)).toBe('-')
    expect(formatMoney(undefined)).toBe('-')
    expect(formatMoney('abc')).toBe('-')
  })
})

describe('parseServerDate', () => {
  it('treats naive datetimes as UTC', () => {
    expect(parseServerDate('2025-01-01T10:00:00').toISOString()).toBe('2025-01-01T10:00:00.000Z')
  })
  it('keeps explicit offsets', () => {
    expect(parseServerDate('2025-01-01T10:00:00+02:00').toISOString()).toBe('2025-01-01T08:00:00.000Z')
  })
})

describe('formatDuration', () => {
  it('shows minutes under an hour', () => {
    expect(formatDuration('2025-01-01T10:00:00', '2025-01-01T10:45:00')).toBe('45m')
  })
  it('shows hours and minutes', () => {
    expect(formatDuration('2025-01-01T10:00:00', '2025-01-01T12:30:00')).toBe('2h 30m')
  })
  it('never goes negative', () => {
    expect(formatDuration('2025-01-01T12:00:00', '2025-01-01T10:00:00')).toBe('0m')
  })
})

describe('titleCase', () => {
  it('converts snake case to a sentence', () => {
    expect(titleCase('wrong_slot')).toBe('Wrong slot')
    expect(titleCase('car')).toBe('Car')
  })
})

describe('statusTone', () => {
  it('maps statuses to tones', () => {
    expect(statusTone('paid')).toBe('green')
    expect(statusTone('unpaid')).toBe('red')
    expect(statusTone('reserved')).toBe('amber')
    expect(statusTone('cancelled')).toBe('slate')
  })
})

describe('localInputToIso', () => {
  it('produces an ISO UTC string', () => {
    expect(localInputToIso('2025-01-01T10:00')).toMatch(/Z$/)
  })
})
