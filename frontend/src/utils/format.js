const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatAmount(value) {
  const n = Number(value);
  return Number.isFinite(n) ? currency.format(n) : "";
}

export function formatCurrency(value) {
  const n = Number(value);
  return Number.isFinite(n) ? currency.format(n) : "";
}

// Accepts "YYYY-MM" and returns e.g. "March 2024".
export function formatMonth(value) {
  const [y, m] = String(value || "").split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return "";
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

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

export function todayISO() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

/** Last `count` months, newest first, as {value: 'YYYY-MM', label: 'May 2024'}. */
export function monthOptions(count = 12, now = new Date()) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({
      value,
      label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    });
  }
  return out;
}
