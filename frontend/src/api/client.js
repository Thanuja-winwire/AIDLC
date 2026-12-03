export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function messageFromDetail(detail, fallback) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || String(d)).join("; ");
  }
  return fallback;
}

async function request(method, path, body) {
  const options = {
    method,
    credentials: "include",
    headers: {},
  };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const res = await fetch(path, options);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const detail = data && data.detail;
    throw new ApiError(
      res.status,
      messageFromDetail(detail, `Request failed (${res.status})`),
      detail
    );
  }
  return data;
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  listExpenses: () => request("GET", "/api/expenses"),
  createExpense: (payload) => request("POST", "/api/expenses", payload),
  listCategories: () => request("GET", "/api/categories"),
  me: () => request("GET", "/api/auth/me"),
};
