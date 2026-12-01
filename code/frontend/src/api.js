// Thin fetch wrapper. All calls go to /api (proxied to the backend in dev).
const TOKEN_KEY = "parking_token";

export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, message, code, errors) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

export async function api(path, { method = "GET", body, raw = false } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Please try again.");
  }
  if (res.status === 401 && token && !path.startsWith("/auth/login")) onUnauthorized();
  if (!res.ok) {
    let data = {};
    try { data = await res.json(); } catch { /* ignore */ }
    const detail = typeof data.detail === "string" ? data.detail : "Request failed";
    const fields = data.errors?.map((e) => `${e.field}: ${e.message}`).join("; ");
    throw new ApiError(res.status, fields || detail, data.code, data.errors);
  }
  if (raw) return res;
  return res.status === 204 ? null : res.json();
}

export async function downloadCsv(path, filename) {
  const res = await api(path, { raw: true });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const money = (v) => (v == null || v === "" ? "—" : Number(v).toLocaleString(undefined, { style: "currency", currency: "USD" }));
// Backend stores naive UTC; mark as UTC when parsing.
export const fmtDate = (s) => (s ? new Date(s.endsWith("Z") ? s : s + "Z").toLocaleString() : "—");
