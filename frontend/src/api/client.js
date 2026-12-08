const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Object form, kept for code that uses tokenStore.get/set/clear.
export const tokenStore = { get: getToken, set: setToken, clear: clearToken };

export class ApiError extends Error {
  // Accepts (status, message) and also (message, status), both orders are used across the app.
  constructor(a, b) {
    const [status, message] = typeof a === "number" ? [a, b] : [b, a];
    super(message);
    this.status = status;
  }
}

function messageFrom(body, fallback) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) return detail.map((d) => d.msg).join("; ");
  return fallback;
}

export async function api(path, options = {}) {
  const token = getToken();
  // Callers may pass a plain-object body; strings (already serialised) are sent as they are.
  const body =
    options.body !== undefined && typeof options.body === "object" && !(options.body instanceof FormData)
      ? JSON.stringify(options.body)
      : options.body;
  const res = await fetch(`/api${path}`, {
    ...options,
    body,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      detail = messageFrom(await res.json(), detail);
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, detail || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

// Helper form used by the order form (US-2): apiRequest(path, { method, body }) with a plain-object body.
export function apiRequest(path, { method = "GET", body } = {}) {
  return api(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
}

// Same call shape under the name used by the feedback story (US-4).
export const apiFetch = apiRequest;
