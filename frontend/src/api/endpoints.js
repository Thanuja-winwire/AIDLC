import { api, request } from "./client.js";

// ASSUMPTION (confirmed by user): api.get(path) / api.post(path, body?) return parsed JSON.

// Auth
export const getMe = () => api.get("/auth/me");

// Enrollment & learning (US-5)
export const getMyCourses = () => api.get("/enrollments/me");
export const getLearnCourse = (courseId) => api.get(`/learn/courses/${courseId}`);
export const completeLesson = (lessonId) => api.post(`/lessons/${lessonId}/complete`);

// Assessments (US-9)
export const getAssessment = (courseId) => request(`/instructor/courses/${courseId}/assessment`);

export const saveAssessment = (courseId, payload) =>
  request(`/instructor/courses/${courseId}/assessment`, { method: "PUT", body: payload });

// Instructor course authoring (US-8)
export const instructorApi = {
  listCourses: () => request("/instructor/courses"),
  createCourse: (payload) => request("/instructor/courses", { method: "POST", body: payload }),
  getCourse: (id) => request(`/instructor/courses/${id}`),
  updateCourse: (id, payload) =>
    request(`/instructor/courses/${id}`, { method: "PUT", body: payload }),
  deleteCourse: (id) => request(`/instructor/courses/${id}`, { method: "DELETE" }),
  publishCourse: (id) => request(`/instructor/courses/${id}/publish`, { method: "POST" }),
  addLesson: (courseId, payload) =>
    request(`/instructor/courses/${courseId}/lessons`, { method: "POST", body: payload }),
  updateLesson: (id, payload) =>
    request(`/instructor/lessons/${id}`, { method: "PUT", body: payload }),
  deleteLesson: (id) => request(`/instructor/lessons/${id}`, { method: "DELETE" }),
  reorderLessons: (courseId, lessonIds) =>
    request(`/instructor/courses/${courseId}/lessons/order`, {
      method: "PUT",
      body: { lesson_ids: lessonIds },
    }),
};
