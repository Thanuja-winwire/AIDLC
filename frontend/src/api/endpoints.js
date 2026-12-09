import { apiFetch } from "./client.js";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function parse(response) {
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body && typeof body.detail === "string") detail = body.detail;
    } catch {
      /* keep default message */
    }
    throw new ApiError(response.status, detail);
  }
  return response.json();
}

// US-10: roster of learners enrolled in an instructor's own course.
export async function getRoster(courseId) {
  const response = await apiFetch(`/instructor/courses/${encodeURIComponent(courseId)}/roster`);
  return parse(response);
}
