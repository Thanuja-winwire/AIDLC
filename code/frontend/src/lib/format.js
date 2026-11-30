export function formatDate(value) {
  if (!value) return '-';
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatMoney(value) {
  if (value === null || value === undefined) return '-';
  return Number(value).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export function warrantyLabel(product) {
  if (!product) return '';
  if (product.warrantyState === 'ACTIVE') {
    return product.daysRemaining === 1 ? '1 day left' : `${product.daysRemaining} days left`;
  }
  return 'Expired';
}

export const STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  ASSIGNED: 'Assigned',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const PRIORITY_LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', URGENT: 'Urgent' };

export function toIsoFromLocal(localValue) {
  return localValue ? new Date(localValue).toISOString() : null;
}
