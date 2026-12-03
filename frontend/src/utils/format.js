const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatAmount(value) {
  const n = Number(value);
  return Number.isFinite(n) ? currency.format(n) : "";
}

export const formatCurrency = formatAmount;

// Accepts "YYYY-MM-DD" and formats without timezone shifting.
export function formatDate(value) {
  if (!value) return "";
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Accepts "YYYY-MM" and returns e.g. "May 2024".
export function formatMonth(value) {
  if (!value) return "";
  const [y, m] = String(value).slice(0, 7).split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return "";
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { year: "numeric", month: "short" });
}

export function todayISO() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}
