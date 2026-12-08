const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Object form, kept for code that uses tokenStore.get/set/clear.
export const tokenStore = { get: getToken, set: setToken, clear: clearToken };

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, options = {}) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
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
