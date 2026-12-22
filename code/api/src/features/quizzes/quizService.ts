import { errors } from '../../errors';
import type {
  Actor,
  Answer,
  AttemptResponse,
  LearnerQuiz,
  ManagedQuiz,
  QuizInput,
} from '../../types';
import type { CertificateService } from '../certificates/certificateService';
import { toCertificate } from '../certificates/certificateService';
import type { CourseRepository } from '../courses/courseRepository';
import { findManagedCourse } from '../courses/courseService';
import type { LearningRepository } from '../learning/learningRepository';
import { findEnrolledCourse } from '../learning/learningService';
import { computeProgress, quizStanding } from '../learning/progress';
import { gradeAttempt, toLearnerQuiz, toManagedQuiz } from './grading';
import type { QuizRecord, QuizRepository } from './quizRepository';

interface Dependencies {
  courses: CourseRepository;
  quizzes: QuizRepository;
  learning: LearningRepository;
  certificates: CertificateService;
}

export function createQuizService({ courses, quizzes, learning, certificates }: Dependencies) {
  /** A current quiz that belongs to the course in the path. */
  async function findInCourse(courseId: string, quizId: string): Promise<QuizRecord> {
    const quiz = await quizzes.findById(quizId);
    if (!quiz || quiz.courseId !== courseId) throw errors.notFound('Quiz');
    return quiz;
  }

  return {
    async create(actor: Actor, courseId: string, input: QuizInput): Promise<ManagedQuiz> {
      await findManagedCourse(courses, actor, courseId);
      return toManagedQuiz(await quizzes.create(courseId, input));
    },

    async replace(
      actor: Actor,
      courseId: string,
      quizId: string,
      input: QuizInput,
    ): Promise<ManagedQuiz> {
      await findManagedCourse(courses, actor, courseId);
      await findInCourse(courseId, quizId);
      return toManagedQuiz(await quizzes.replace(quizId, input));
    },

    async remove(actor: Actor, courseId: string, quizId: string): Promise<void> {
      await findManagedCourse(courses, actor, courseId);
      await findInCourse(courseId, quizId);
      await quizzes.remove(quizId);
    },

    async getForLearner(learnerId: string, courseId: string, quizId: string): Promise<LearnerQuiz> {
      await findEnrolledCourse(courses, learning, learnerId, courseId);
      return toLearnerQuiz(await findInCourse(courseId, quizId));
    },

    async submit(
      learnerId: string,
      courseId: string,
      quizId: string,
      answers: Answer[],
    ): Promise<AttemptResponse> {
      await findEnrolledCourse(courses, learning, learnerId, courseId);
      const quiz = await findInCourse(courseId, quizId);
      const { scorePercent, passed } = gradeAttempt(quiz, answers);
      await learning.addAttempt({ learnerId, quizId, scorePercent, passed });

      const certificate = await certificates.issueIfEligible(learnerId, courseId);
      const [lessons, current, activity] = await Promise.all([
        courses.listLessons(courseId),
        quizzes.listByCourse(courseId),
        learning.getActivity(learnerId, courseId),
      ]);

      return {
        result: { scorePercent, passed, hasPassed: quizStanding(quizId, activity.attempts).passed },
        progress: computeProgress({
          lessonIds: lessons.map((lesson) => lesson.id),
          quizIds: current.map((item) => item.id),
          ...activity,
          certified: certificate !== null,
        }),
        certificate: certificate && toCertificate(certificate),
      };
    },
  };
}

export type QuizService = ReturnType<typeof createQuizService>;
