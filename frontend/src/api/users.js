import { api } from "./client";

export const listUsers = () => api("/users");

export const createUser = (data) =>
  api("/users", { method: "POST", body: JSON.stringify(data) });

export const setUserActive = (id, isActive) =>
  api(`/users/${id}`, { method: "PATCH", body: JSON.stringify({ is_active: isActive }) });
