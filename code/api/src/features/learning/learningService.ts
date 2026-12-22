import { errors } from '../../errors';
import type {
  CatalogCourse,
  CompletionResponse,
  CourseDetail,
  Enrollment,
  LearnView,
  MyCourse,
} from '../../types';
import type { CertificateService } from '../certificates/certificateService';
import { toCertificate } from '../certificates/certificateService';
import type { CourseRecord, CourseRepository } from '../courses/courseRepository';
import type { QuizRepository } from '../quizzes/quizRepository';
import type { EnrollmentRecord, LearningRepository } from './learningRepository';
import { computeProgress, quizStanding } from './progress';

interface Dependencies {
  courses: CourseRepository;
  quizzes: QuizRepository;
  learning: LearningRepository;
  certificates: CertificateService;
}

/**
 * A course the learner is enrolled in, published or not. Without an enrollment, an
 * unpublished course is reported as not found.
 */
export async function findEnrolledCourse(
  courses: CourseRepository,
  learning: LearningRepository,
  learnerId: string,
  courseId: string,
): Promise<CourseRecord> {
  const course = await courses.findById(courseId);
  if (!course) throw errors.notFound('Course');
  if (!(await learning.findEnrollment(learnerId, courseId))) {
    throw course.published ? errors.notEnrolled() : errors.notFound('Course');
  }
  return course;
}

const toEnrollment = ({ courseId, enrolledAt }: EnrollmentRecord): Enrollment => ({
  courseId,
  enrolledAt: enrolledAt.toISOString(),
});

export function createLearningService({ courses, quizzes, learning, certificates }: Dependencies) {
  async function loadCourseState(learnerId: string, courseId: string) {
    const [lessons, quizList, activity] = await Promise.all([
      courses.listLessons(courseId),
      quizzes.listByCourse(courseId),
      learning.getActivity(learnerId, courseId),
    ]);
    const progress = (certified: boolean) =>
      computeProgress({
        lessonIds: lessons.map((lesson) => lesson.id),
        quizIds: quizList.map((quiz) => quiz.id),
        ...activity,
        certified,
      });
    return { lessons, quizList, activity, progress };
  }

  return {
    async catalog(learnerId: string): Promise<CatalogCourse[]> {
      const [published, enrollments] = await Promise.all([
        courses.list({ publishedOnly: true }),
        learning.listEnrollments(learnerId),
      ]);
      const enrolled = new Set(enrollments.map((enrollment) => enrollment.courseId));
      return published.map(
        ({ id, title, description, instructorName, lessonCount, quizCount }) => ({
          id,
          title,
          description,
          instructorName,
          lessonCount,
          quizCount,
          enrolled: enrolled.has(id),
        }),
      );
    },

    async courseDetail(learnerId: string, courseId: string): Promise<CourseDetail> {
      const course = await courses.findById(courseId);
      const enrollment = course && (await learning.findEnrollment(learnerId, courseId));
      if (!course || (!course.published && !enrollment)) throw errors.notFound('Course');
      if (enrollment) await certificates.issueIfEligible(learnerId, courseId);

      const [lessons, quizList] = await Promise.all([
        courses.listLessons(courseId),
        quizzes.listByCourse(courseId),
      ]);
      const { id, title, description, instructorName } = course;
      return {
        id,
        title,
        description,
        instructorName,
        lessonCount: lessons.length,
        quizCount: quizList.length,
        enrolled: Boolean(enrollment),
        lessons: lessons.map((lesson) => ({ id: lesson.id, title: lesson.title })),
        quizzes: quizList.map((quiz) => ({ id: quiz.id, title: quiz.title })),
      };
    },

    async enroll(learnerId: string, courseId: string) {
      const course = await courses.findById(courseId);
      if (!course) throw errors.notFound('Course');

      const existing = await learning.findEnrollment(learnerId, courseId);
      if (existing) return { enrollment: toEnrollment(existing), created: false };
      if (!course.published) throw errors.notFound('Course');

      const { enrollment, created } = await learning.enroll(learnerId, courseId);
      return { enrollment: toEnrollment(enrollment), created };
    },

    async myCourses(learnerId: string): Promise<MyCourse[]> {
      const enrollments = await learning.listEnrollments(learnerId);
      const mine: MyCourse[] = [];
      for (const { courseId } of enrollments) {
        const certificate = await certificates.issueIfEligible(learnerId, courseId);
        const course = await courses.findById(courseId);
        if (!course) continue;
        const state = await loadCourseState(learnerId, courseId);
        mine.push({
          id: course.id,
          title: course.title,
          instructorName: course.instructorName,
          progress: state.progress(certificate !== null),
        });
      }
      return mine.sort((a, b) => a.title.localeCompare(b.title));
    },

    async learnView(learnerId: string, courseId: string): Promise<LearnView> {
      const course = await findEnrolledCourse(courses, learning, learnerId, courseId);
      const certificate = await certificates.issueIfEligible(learnerId, courseId);
      const { lessons, quizList, activity, progress } = await loadCourseState(learnerId, courseId);
      const done = new Set(activity.completedLessonIds);
      return {
        id: course.id,
        title: course.title,
        lessons: lessons.map((lesson) => ({ ...lesson, completed: done.has(lesson.id) })),
        quizzes: quizList.map(({ id, title, passMark }) => ({
          id,
          title,
          passMark,
          ...quizStanding(id, activity.attempts),
        })),
        progress: progress(certificate !== null),
        certificateId: certificate?.id ?? null,
      };
    },

    async completeLesson(
      learnerId: string,
      courseId: string,
      lessonId: string,
    ): Promise<CompletionResponse> {
      await findEnrolledCourse(courses, learning, learnerId, courseId);
      const current = await courses.listLessons(courseId);
      if (!current.some((lesson) => lesson.id === lessonId)) throw errors.notFound('Lesson');

      await learning.completeLesson(learnerId, lessonId);
      const certificate = await certificates.issueIfEligible(learnerId, courseId);
      const state = await loadCourseState(learnerId, courseId);
      return {
        progress: state.progress(certificate !== null),
        certificate: certificate && toCertificate(certificate),
      };
    },
  };
}

export type LearningService = ReturnType<typeof createLearningService>;
