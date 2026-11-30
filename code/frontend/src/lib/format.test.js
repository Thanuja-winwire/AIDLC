import { describe, expect, it } from 'vitest';
import { formatDate, formatMoney, toIsoFromLocal, warrantyLabel } from './format.js';

describe('format helpers', () => {
  it('returns a dash for empty dates', () => {
    expect(formatDate(null)).toBe('-');
  });

  it('formats a date-only string without timezone shift', () => {
    expect(formatDate('2024-03-15')).toContain('15');
  });

  it('formats money and handles null', () => {
    expect(formatMoney(null)).toBe('-');
    expect(formatMoney(10)).toContain('10');
  });

  it('labels active and expired warranties', () => {
    expect(warrantyLabel({ warrantyState: 'ACTIVE', daysRemaining: 5 })).toBe('5 days left');
    expect(warrantyLabel({ warrantyState: 'ACTIVE', daysRemaining: 1 })).toBe('1 day left');
    expect(warrantyLabel({ warrantyState: 'EXPIRED', daysRemaining: 0 })).toBe('Expired');
  });

  it('converts local input to ISO', () => {
    expect(toIsoFromLocal('')).toBeNull();
    expect(toIsoFromLocal('2030-01-01T10:00')).toMatch(/Z$/);
  });
});
