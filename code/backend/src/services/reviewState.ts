import type { ReviewState, Status } from '../types';

/** The calendar date (YYYY-MM-DD) in the local time zone of this machine. */
export function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Dates in YYYY-MM-DD form sort correctly as plain strings. */
export function reviewState(status: Status, reviewDate: string | null, today: string): ReviewState {
  if (status !== 'decided' || reviewDate === null) return 'none';
  if (reviewDate < today) return 'overdue';
  return reviewDate === today ? 'due' : 'none';
}
