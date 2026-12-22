import type { Db } from '../../db';
import type { AttemptRecord } from '../learning/learningRepository';

export interface CourseActivity {
  /** Every enrolled learner, including deactivated ones, ordered by name. */
  learners: { id: string; name: string; email: string }[];
  completions: { learnerId: string; lessonId: string }[];
  attempts: (AttemptRecord & { learnerId: string })[];
  certifiedLearnerIds: string[];
}

export interface ReportingRepository {
  /** Read-only: viewing a report never issues certificates. */
  getCourseActivity(courseId: string): Promise<CourseActivity>;
}

export function createReportingRepository(db: Db): ReportingRepository {
  return {
    async getCourseActivity(courseId) {
      const [enrollments, completions, attempts, certificates] = await Promise.all([
        db.enrollment.findMany({
          where: { courseId },
          orderBy: [{ learner: { name: 'asc' } }, { learner: { email: 'asc' } }],
          select: { learner: { select: { id: true, name: true, email: true } } },
        }),
        db.lessonCompletion.findMany({
          where: { lesson: { courseId, removedAt: null } },
          select: { learnerId: true, lessonId: true },
        }),
        db.quizAttempt.findMany({
          where: { quiz: { courseId, removedAt: null } },
          select: { learnerId: true, quizId: true, scorePercent: true, passed: true },
        }),
        db.certificate.findMany({ where: { courseId }, select: { learnerId: true } }),
      ]);

      return {
        learners: enrollments.map((enrollment) => enrollment.learner),
        completions,
        attempts,
        certifiedLearnerIds: certificates.map((certificate) => certificate.learnerId),
      };
    },
  };
}
