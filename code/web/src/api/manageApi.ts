import { request, segment } from './client';
import type {
  CourseProgressReport,
  Lesson,
  LessonInput,
  ManagedCourse,
  ManagedCourseSummary,
  ManagedQuiz,
  QuizInput,
} from './types';

type CourseResponse = { course: ManagedCourse };

const courses = '/api/manage/courses';
const course = (courseId: string) => `${courses}/${segment(courseId)}`;
const lesson = (courseId: string, lessonId: string) =>
  `${course(courseId)}/lessons/${segment(lessonId)}`;
const quiz = (courseId: string, quizId: string) =>
  `${course(courseId)}/quizzes/${segment(quizId)}`;

export const manageApi = {
  list: () => request<{ courses: ManagedCourseSummary[] }>('GET', courses),
  create: (input: { title: string; description: string }) =>
    request<CourseResponse>('POST', courses, input),
  get: (courseId: string) => request<CourseResponse>('GET', course(courseId)),
  update: (courseId: string, changes: { title?: string; description?: string }) =>
    request<CourseResponse>('PATCH', course(courseId), changes),
  publish: (courseId: string) =>
    request<CourseResponse>('POST', `${course(courseId)}/publish`),
  unpublish: (courseId: string) =>
    request<CourseResponse>('POST', `${course(courseId)}/unpublish`),
  remove: (courseId: string) => request<void>('DELETE', course(courseId)),

  addLesson: (courseId: string, input: LessonInput) =>
    request<{ lesson: Lesson }>('POST', `${course(courseId)}/lessons`, input),
  updateLesson: (courseId: string, lessonId: string, input: LessonInput) =>
    request<{ lesson: Lesson }>('PATCH', lesson(courseId, lessonId), input),
  removeLesson: (courseId: string, lessonId: string) =>
    request<void>('DELETE', lesson(courseId, lessonId)),
  reorderLessons: (courseId: string, lessonIds: string[]) =>
    request<{ lessons: Lesson[] }>('PUT', `${course(courseId)}/lesson-order`, { lessonIds }),

  createQuiz: (courseId: string, input: QuizInput) =>
    request<{ quiz: ManagedQuiz }>('POST', `${course(courseId)}/quizzes`, input),
  replaceQuiz: (courseId: string, quizId: string, input: QuizInput) =>
    request<{ quiz: ManagedQuiz }>('PUT', quiz(courseId, quizId), input),
  removeQuiz: (courseId: string, quizId: string) =>
    request<void>('DELETE', quiz(courseId, quizId)),

  progress: (courseId: string) =>
    request<CourseProgressReport>('GET', `${course(courseId)}/progress`),
};
