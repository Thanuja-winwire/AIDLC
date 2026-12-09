import { api } from "./client.js";

// ASSUMPTION (confirmed by user): api.get(path) / api.post(path, body?) return parsed JSON.

// Auth
export const getMe = () => api.get("/auth/me");

// Enrollment & learning (US-5)
export const getMyCourses = () => api.get("/enrollments/me");
export const getLearnCourse = (courseId) => api.get(`/learn/courses/${courseId}`);
export const completeLesson = (lessonId) => api.post(`/lessons/${lessonId}/complete`);

export const getAssessment = (courseId) => request(`/instructor/courses/${courseId}/assessment`);

export const saveAssessment = (courseId, payload) =>
  request(`/instructor/courses/${courseId}/assessment`, { method: "PUT", body: payload });
