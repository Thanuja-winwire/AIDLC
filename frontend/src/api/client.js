async function request(path, params) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v) query.set(k, v);
  });
  const qs = query.toString();
  const res = await fetch(`/api${path}${qs ? `?${qs}` : ""}`, {
    credentials: "include",
  });
  if (!res.ok) {
    const err = new Error(`Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/** @param {{category?: string, month?: string}} filters month is YYYY-MM */
export const listExpenses = (filters = {}) => request("/expenses", filters);
export const listCategories = () => request("/categories");
