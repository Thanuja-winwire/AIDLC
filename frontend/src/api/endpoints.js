import { request } from "./client.js";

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
