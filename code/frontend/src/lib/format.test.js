import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatMoney,
  isFinalStatus,
  isFutureLocalInput,
  warrantyText,
} from './format';

describe('format helpers', () => {
  it('formats plain dates without timezone shifting', () => {
    const text = formatDate('2024-03-05');
    expect(text).toContain('Mar');
    expect(text).toContain('5');
    expect(text).toContain('2024');
  });

  it('returns a dash for empty values', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatMoney('')).toBe('—');
  });

  it('formats money', () => {
    expect(formatMoney(12.5)).toBe('$12.50');
  });

  it('describes warranty state', () => {
    expect(warrantyText('ACTIVE', 12)).toBe('12 days left');
    expect(warrantyText('ACTIVE', 1)).toBe('1 day left');
    expect(warrantyText('EXPIRED', 0)).toBe('Expired');
  });

  it('detects final statuses', () => {
    expect(isFinalStatus('COMPLETED')).toBe(true);
    expect(isFinalStatus('CANCELLED')).toBe(true);
    expect(isFinalStatus('SCHEDULED')).toBe(false);
  });

  it('detects future datetime-local values', () => {
    expect(isFutureLocalInput('2999-01-01T10:00')).toBe(true);
    expect(isFutureLocalInput('2000-01-01T10:00')).toBe(false);
    expect(isFutureLocalInput('')).toBe(false);
  });
});
