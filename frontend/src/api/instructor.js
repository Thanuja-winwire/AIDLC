import { getToken } from "./client.js";

// Self-contained on purpose: only relies on getToken, which every version of client.js exports.
const BASE_URL = import.meta.env?.VITE_API_URL || "/api";

export class RosterError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// US-10: roster of learners enrolled in an instructor's own course.
export async function getRoster(courseId) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(
    `${BASE_URL}/instructor/courses/${encodeURIComponent(courseId)}/roster`,
    { headers },
  );
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body && typeof body.detail === "string") detail = body.detail;
    } catch {
      /* keep default message */
    }
    throw new RosterError(response.status, detail);
  }
  return response.json();
}
