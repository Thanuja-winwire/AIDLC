import { Db, isUniqueViolation } from '../../db';

export interface EnrollmentRecord {
  courseId: string;
  enrolledAt: Date;
}

export interface AttemptRecord {
  quizId: string;
  scorePercent: number;
  passed: boolean;
}

/** One learner's history in a course, including items that have since been removed. */
export interface LearnerActivity {
  completedLessonIds: string[];
  attempts: AttemptRecord[];
}

export interface LearningRepository {
  findEnrollment(learnerId: string, courseId: string): Promise<EnrollmentRecord | null>;
  /** Enrollments in courses that have not been removed. */
  listEnrollments(learnerId: string): Promise<EnrollmentRecord[]>;
  /** Returns the existing enrollment, with `created: false`, if there is one. */
  enroll(
    learnerId: string,
    courseId: string,
  ): Promise<{ enrollment: EnrollmentRecord; created: boolean }>;
  /** Does nothing if the lesson is already completed. */
  completeLesson(learnerId: string, lessonId: string): Promise<void>;
  getActivity(learnerId: string, courseId: string): Promise<LearnerActivity>;
}

const enrollmentFields = { courseId: true, enrolledAt: true };

export function createLearningRepository(db: Db): LearningRepository {
  const findEnrollment = (learnerId: string, courseId: string) =>
    db.enrollment.findUnique({
      where: { learnerId_courseId: { learnerId, courseId } },
      select: enrollmentFields,
    });

  return {
    findEnrollment,

    listEnrollments: (learnerId) =>
      db.enrollment.findMany({
        where: { learnerId, course: { removedAt: null } },
        select: enrollmentFields,
      }),

    async enroll(learnerId, courseId) {
      try {
        const enrollment = await db.enrollment.create({
          data: { learnerId, courseId },
          select: enrollmentFields,
        });
        return { enrollment, created: true };
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        const enrollment = await findEnrollment(learnerId, courseId);
        if (!enrollment) throw error;
        return { enrollment, created: false };
      }
    },

    async completeLesson(learnerId, lessonId) {
      await db.lessonCompletion.createMany({
        data: [{ learnerId, lessonId }],
        skipDuplicates: true,
      });
    },

    async getActivity(learnerId, courseId) {
      const [completions, attempts] = await Promise.all([
        db.lessonCompletion.findMany({
          where: { learnerId, lesson: { courseId } },
          select: { lessonId: true },
        }),
        db.quizAttempt.findMany({
          where: { learnerId, quiz: { courseId } },
          select: { quizId: true, scorePercent: true, passed: true },
        }),
      ]);
      return { completedLessonIds: completions.map((row) => row.lessonId), attempts };
    },
  };
}
