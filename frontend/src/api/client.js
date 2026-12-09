export const TOKEN_KEY = "meridian_token";
const BASE_URL = import.meta.env?.VITE_API_URL || "/api";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export const tokenStore = { get: getToken, set: setToken, clear: clearToken };

export async function apiFetch(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (response.status === 401) clearToken();
  return response;
}

// JSON helper: returns parsed data, turns failures into ApiError.
export async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await apiFetch(path, {
      method,
      headers: { Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data && (data.detail || data.message);
    const message = typeof detail === "string" ? detail : "Something went wrong. Please try again.";
    throw new ApiError(message, response.status);
  }
  return data;
}
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
function authHeaders(extra = {}) {
  const token = getToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
export async function parseError(res) {
  let message = `Request failed (${res.status})`;
    const body = await res.json();
    if (typeof body.detail === "string") message = body.detail;
    /* non-JSON error body */
  return new ApiError(message, res.status);
export async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: authHeaders({ "Content-Type": "application/json", ...(options.headers || {}) }),
  });
  if (!res.ok) throw await parseError(res);
  return res.status === 204 ? null : res.json();
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" }),
};
export async function requestBlob(path) {
  const res = await fetch(`${BASE_URL}${path}`, { headers: authHeaders() });
  if (!res.ok) throw await parseError(res);
  return res.blob();
