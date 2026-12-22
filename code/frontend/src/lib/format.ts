import type { ReviewState, Status } from '../api/types';

const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** Formats a YYYY-MM-DD calendar date without shifting it across time zones. */
export function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return dateFormat.format(new Date(year, month - 1, day));
}

/** Formats an ISO timestamp as a local date. */
export const formatTimestamp = (value: string): string => dateFormat.format(new Date(value));

/** Today's local date as YYYY-MM-DD, for date inputs. */
export function todayString(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export const statusLabels: Record<Status, string> = {
  open: 'Open',
  decided: 'Decided',
  reviewed: 'Reviewed',
};

export const reviewStateLabels: Record<Exclude<ReviewState, 'none'>, string> = {
  due: 'Review due today',
  overdue: 'Review overdue',
};
