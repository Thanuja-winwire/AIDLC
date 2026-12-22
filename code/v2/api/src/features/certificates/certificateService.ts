import { randomInt } from 'node:crypto';
import { errors } from '../../errors';
import type { Certificate } from '../../types';
import type { CourseRepository } from '../courses/courseRepository';
import type { LearningRepository } from '../learning/learningRepository';
import { computeProgress, isEligible } from '../learning/progress';
import type { QuizRepository } from '../quizzes/quizRepository';
import type { UserRepository } from '../users/userRepository';
import type { CertificateRecord, CertificateRepository } from './certificateRepository';
import { renderCertificate } from './pdfRenderer';

interface Dependencies {
  certificates: CertificateRepository;
  courses: CourseRepository;
  quizzes: QuizRepository;
  learning: LearningRepository;
  users: UserRepository;
  now: () => Date;
  verificationUrl: string;
}

// Leaves out characters that are easily confused, such as 0 and O.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function certificateNumber(year: number): string {
  const code = Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `MLP-${year}-${code}`;
}

export function toCertificate(record: CertificateRecord): Certificate {
  return {
    id: record.id,
    number: record.number,
    courseId: record.courseId,
    courseTitle: record.courseTitle,
    learnerName: record.learnerName,
    completedAt: record.completedAt.toISOString(),
  };
}

export function createCertificateService(deps: Dependencies) {
  const { certificates, courses, quizzes, learning, users, now, verificationUrl } = deps;

  /** The only place certificates are created. Returns null if the learner is not eligible. */
  async function issueIfEligible(
    learnerId: string,
    courseId: string,
  ): Promise<CertificateRecord | null> {
    const existing = await certificates.find(learnerId, courseId);
    if (existing) return existing;

    const course = await courses.findById(courseId);
    if (!course || !(await learning.findEnrollment(learnerId, courseId))) return null;

    const [lessons, quizList, activity] = await Promise.all([
      courses.listLessons(courseId),
      quizzes.listByCourse(courseId),
      learning.getActivity(learnerId, courseId),
    ]);
    const progress = computeProgress({
      lessonIds: lessons.map((lesson) => lesson.id),
      quizIds: quizList.map((quiz) => quiz.id),
      ...activity,
      certified: false,
    });
    if (!isEligible(progress)) return null;

    const learner = await users.findById(learnerId);
    if (!learner) return null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const created = await certificates.create({
        learnerId,
        courseId,
        number: certificateNumber(now().getUTCFullYear()),
        learnerName: learner.name,
        courseTitle: course.title,
      });
      if (created) return created;
    }
    throw new Error('Could not generate a unique certificate number');
  }

  return {
    issueIfEligible,

    async listForLearner(learnerId: string): Promise<Certificate[]> {
      for (const { courseId } of await learning.listEnrollments(learnerId)) {
        await issueIfEligible(learnerId, courseId);
      }
      return (await certificates.listByLearner(learnerId)).map(toCertificate);
    },

    async pdf(learnerId: string, certificateId: string) {
      const record = await certificates.findOwned(certificateId, learnerId);
      if (!record) throw errors.notFound('Certificate');
      return {
        number: record.number,
        content: await renderCertificate(record, verificationUrl),
      };
    },
  };
}

export type CertificateService = ReturnType<typeof createCertificateService>;
