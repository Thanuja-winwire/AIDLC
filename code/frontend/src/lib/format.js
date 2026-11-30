export const STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  ASSIGNED: 'Assigned',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

/** Happy-path order used by the status timeline. */
export const STATUS_FLOW = ['SUBMITTED', 'ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'];

export const PRIORITY_LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', URGENT: 'Urgent' };

export const ROLE_LABELS = { ADMIN: 'Admin', CUSTOMER: 'Customer', TECHNICIAN: 'Technician' };

export function isFinalStatus(status) {
  return status === 'COMPLETED' || status === 'CANCELLED';
}

function toDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`);
  }
  return new Date(value);
}

export function formatDate(value) {
  if (!value) return '—';
  return toDate(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return toDate(value).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '—';
  return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function warrantyText(state, daysRemaining) {
  if (state !== 'ACTIVE') return 'Expired';
  if (daysRemaining === 1) return '1 day left';
  return `${daysRemaining} days left`;
}

/** Converts a datetime-local input value to an ISO instant string. */
export function localInputToIso(value) {
  return new Date(value).toISOString();
}

export function isFutureLocalInput(value) {
  if (!value) return false;
  return new Date(value).getTime() > Date.now();
}

export function todayIso() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
