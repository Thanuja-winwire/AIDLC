import axios from "axios";

export const TOKEN_KEY = "lms_token";

const client = axios.create({ baseURL: "/api" });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || "";
    // FR-A3: a 401 clears the token and returns to /login (except failed login attempts).
    if (error.response?.status === 401 && !url.includes("/auth/login")) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== "/login") window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return fallback;
}

export default client;

// ---- Course management (US-3): thin fetch wrapper; paths are relative and Vite proxies /api in dev ----
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function apiErrorMessage(body, status) {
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
  if (!res.ok) throw new ApiError(res.status, apiErrorMessage(data, res.status));
  return data;
}

export const coursesApi = {
  listMine: () => api("/api/courses?mine=true"),
  get: (id) => api(`/api/courses/${id}`),
  create: (payload) => api("/api/courses", { method: "POST", body: payload }),
  update: (id, payload) => api(`/api/courses/${id}`, { method: "PUT", body: payload }),
  remove: (id) => api(`/api/courses/${id}`, { method: "DELETE" }),
};
