import { request } from "./client.js";

// Assessments (US-6). Paths match the backend routes under /api/courses.
export const getQuiz = (courseId) => request(`/courses/${courseId}/quiz`);

// answers: { "<question_id>": <option_id> }
export const submitAttempt = (courseId, answers) =>
  request(`/courses/${courseId}/attempts`, { method: "POST", body: { answers } });

export const getAttemptSummary = (courseId) => request(`/courses/${courseId}/attempts/summary`);
