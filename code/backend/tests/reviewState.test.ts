import { describe, expect, it } from 'vitest';
import { localToday, reviewState } from '../src/services/reviewState';

const today = '2027-03-15';

describe('reviewState', () => {
  it('is overdue after the review date and due on it', () => {
    expect(reviewState('decided', '2027-03-14', today)).toBe('overdue');
    expect(reviewState('decided', today, today)).toBe('due');
    expect(reviewState('decided', '2027-03-16', today)).toBe('none');
  });

  it('applies only to decided decisions', () => {
    expect(reviewState('open', null, today)).toBe('none');
    expect(reviewState('reviewed', '2027-03-01', today)).toBe('none');
  });
});

describe('localToday', () => {
  it('formats the local calendar date with padding', () => {
    expect(localToday(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });
});
