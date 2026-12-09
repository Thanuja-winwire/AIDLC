import { getToken } from "./client.js";

const BASE_URL = import.meta.env?.VITE_API_URL || "/api";

async function send(method, path, data) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  let body = null;
  if (response.status !== 204) {
    try {
      body = await response.json();
    } catch {
      body = null;
    }
  }
  if (!response.ok) throw new Error(body?.detail || `Request failed (${response.status})`);
  return body;
}

export const getTotals = () => send("GET", "/admin/totals");
export const listUsers = (q = "") =>
  send("GET", `/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`);
export const createUser = (data) => send("POST", "/admin/users", data);
export const updateUser = (id, data) => send("PATCH", `/admin/users/${id}`, data);
export const listAdminCourses = () => send("GET", "/admin/courses");
export const updateAdminCourse = (id, data) => send("PATCH", `/admin/courses/${id}`, data);
export const deleteAdminCourse = (id) => send("DELETE", `/admin/courses/${id}`);
