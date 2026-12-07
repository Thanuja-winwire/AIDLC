// Thin fetch wrapper. Paths are relative ("/api/..."); Vite proxies them to the backend in dev.
export const TOKEN_KEY = "lms_token";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function errorMessage(body, status) {
  const detail = body && body.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d.msg).join("; ");
  }
  return `Request failed (${status})`;
}

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) throw new ApiError(res.status, errorMessage(data, res.status));
  return data;
}

export const coursesApi = {
  listMine: () => api("/api/courses?mine=true"),
  get: (id) => api(`/api/courses/${id}`),
  create: (payload) => api("/api/courses", { method: "POST", body: payload }),
  update: (id, payload) => api(`/api/courses/${id}`, { method: "PUT", body: payload }),
  remove: (id) => api(`/api/courses/${id}`, { method: "DELETE" }),
};
