export class ApiError extends Error {
  constructor(message, status, detail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function extractMessage(data, fallback) {
  if (!data) return fallback;
  const { detail } = data;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0];
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : null;
    const msg = first.msg || fallback;
    return field && field !== "body" ? `${field}: ${msg}` : msg;
  }
  return fallback;
}

export async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      extractMessage(data, "Something went wrong. Please try again."),
      response.status,
      data ? data.detail : undefined
    );
  }
  return data;
}

/** Builds /api/expenses with optional category and month (YYYY-MM) filters. */
function expensesPath({ category, month } = {}) {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (month) query.set("month", month);
  const qs = query.toString();
  return `/api/expenses${qs ? `?${qs}` : ""}`;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  register: (email, password) => request("/api/auth/register", { method: "POST", body: { email, password } }),
  login: (email, password) => request("/api/auth/login", { method: "POST", body: { email, password } }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  me: () => request("/api/auth/me"),
  listExpenses: (filters) => request(expensesPath(filters)),
  createExpense: (payload) => request("/api/expenses", { method: "POST", body: payload }),
  listCategories: () => request("/api/categories"),
  summary: () => request("/api/summary"),
  monthly: () => request("/api/summary/monthly"),
  getMonthlyTotals: () => request("/api/summary/monthly"),
  getCategoryTotals: (month) =>
    request(month ? `/api/summary/by-category?month=${encodeURIComponent(month)}` : "/api/summary/by-category"),
};

export const listExpenses = api.listExpenses;
export const listCategories = api.listCategories;
