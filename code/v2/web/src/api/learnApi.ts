import { request, segment } from './client';
import type {
  Answer,
  AttemptResponse,
  CatalogCourse,
  CompletionResponse,
  CourseDetail,
  Enrollment,
  LearnerQuiz,
  LearnView,
  MyCourse,
} from './types';

const course = (courseId: string) => `/api/courses/${segment(courseId)}`;
const quiz = (courseId: string, quizId: string) =>
  `${course(courseId)}/quizzes/${segment(quizId)}`;

export const learnApi = {
  catalog: () => request<{ courses: CatalogCourse[] }>('GET', '/api/catalog'),
  course: (courseId: string) => request<{ course: CourseDetail }>('GET', course(courseId)),
  enroll: (courseId: string) =>
    request<{ enrollment: Enrollment }>('POST', `${course(courseId)}/enrollment`),
  myCourses: () => request<{ courses: MyCourse[] }>('GET', '/api/me/courses'),
  learn: (courseId: string) =>
    request<{ course: LearnView }>('GET', `${course(courseId)}/learn`),
  completeLesson: (courseId: string, lessonId: string) =>
    request<CompletionResponse>(
      'PUT',
      `${course(courseId)}/lessons/${segment(lessonId)}/completion`,
    ),
  quiz: (courseId: string, quizId: string) =>
    request<{ quiz: LearnerQuiz }>('GET', quiz(courseId, quizId)),
  submitAttempt: (courseId: string, quizId: string, answers: Answer[]) =>
    request<AttemptResponse>('POST', `${quiz(courseId, quizId)}/attempts`, { answers }),
};
