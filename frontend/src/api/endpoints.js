import { apiFetch } from "./client.js";

// Auth
export const getMe = () => apiFetch("/auth/me");

// Enrollment & learning (US-5)
export const getMyCourses = () => apiFetch("/enrollments/me");
export const getLearnCourse = (courseId) => apiFetch(`/learn/courses/${courseId}`);
export const completeLesson = (lessonId) =>
  apiFetch(`/lessons/${lessonId}/complete`, { method: "POST" });
