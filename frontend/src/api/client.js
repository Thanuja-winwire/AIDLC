const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let unauthorizedHandler = () => window.location.assign("/login");

/** Lets the app replace the default hard redirect (e.g. with router navigation). */
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn || (() => window.location.assign("/login"));
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function messageFrom(body, fallback) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0];
    if (first.type === "string_too_short") {
      return `Password must be at least ${first.ctx?.min_length ?? 8} characters`;
    }
    if (first.loc?.includes("email")) return "Enter a valid email address";
    return first.msg || fallback;
  }
  return fallback;
}

/**
 * JSON fetch wrapper. Adds the bearer token; a 401 on any protected call clears the
 * token and sends the user to login. `auth: false` calls (login/register) just
 * surface their error message instead.
 */
export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (res.status === 401 && auth) {
    clearToken();
    unauthorizedHandler();
    throw new ApiError(401, "Session expired. Please log in again.");
  }
  if (!res.ok) {
    throw new ApiError(res.status, messageFrom(data, "Something went wrong"));
  }
  return data;
}
