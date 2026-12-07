import { TOKEN_KEY } from "./client.js";

// Course calls for the instructor pages. Self-contained fetch so it does not depend on
// helpers other stories may shape differently; only TOKEN_KEY is shared.
async function call(path, { method = "GET", body } = {}) {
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
  if (!res.ok) {
    const detail = data && data.detail;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail) && detail.length
          ? detail.map((d) => d.msg).join("; ")
          : `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const instructorCoursesApi = {
  create: (payload) => call("/api/courses", { method: "POST", body: payload }),
  update: (id, payload) => call(`/api/courses/${id}`, { method: "PUT", body: payload }),
  remove: (id) => call(`/api/courses/${id}`, { method: "DELETE" }),
  get: (id) => call(`/api/courses/${id}`),
  listMine: () => call("/api/courses?mine=true"),
};
