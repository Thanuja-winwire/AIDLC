import type { Prisma } from '@prisma/client';
import type { Db } from '../../db';
import type { ManagedQuiz, QuizInput } from '../../types';

/** A current quiz with its answer key. Services strip the key before showing it to learners. */
export interface QuizRecord extends ManagedQuiz {
  courseId: string;
}

export interface QuizRepository {
  /** Current quizzes, oldest first. */
  listByCourse(courseId: string): Promise<QuizRecord[]>;
  findById(quizId: string): Promise<QuizRecord | null>;
  create(courseId: string, input: QuizInput): Promise<QuizRecord>;
  /** Replaces the title, pass mark and every question and option. */
  replace(quizId: string, input: QuizInput): Promise<QuizRecord>;
  remove(quizId: string): Promise<void>;
  addAttempt(attempt: {
    learnerId: string;
    quizId: string;
    scorePercent: number;
    passed: boolean;
  }): Promise<void>;
}

const quizSelect = {
  id: true,
  courseId: true,
  title: true,
  passMark: true,
  questions: {
    orderBy: { position: 'asc' },
    select: {
      id: true,
      text: true,
      options: {
        orderBy: { position: 'asc' },
        select: { id: true, text: true, isCorrect: true },
      },
    },
  },
} satisfies Prisma.QuizSelect;

function questionRows(questions: QuizInput['questions']) {
  return questions.map((question, questionIndex) => ({
    text: question.text,
    position: questionIndex + 1,
    options: {
      create: question.options.map((option, optionIndex) => ({
        text: option.text,
        isCorrect: option.isCorrect,
        position: optionIndex + 1,
      })),
    },
  }));
}

export function createQuizRepository(db: Db): QuizRepository {
  return {
    listByCourse: (courseId) =>
      db.quiz.findMany({
        where: { courseId, removedAt: null },
        orderBy: { createdAt: 'asc' },
        select: quizSelect,
      }),

    findById: (quizId) =>
      db.quiz.findFirst({ where: { id: quizId, removedAt: null }, select: quizSelect }),

    create: (courseId, input) =>
      db.quiz.create({
        data: {
          courseId,
          title: input.title,
          passMark: input.passMark,
          questions: { create: questionRows(input.questions) },
        },
        select: quizSelect,
      }),

    replace(quizId, input) {
      return db.$transaction(async (tx) => {
        // Updating the quiz first locks its row, so two saves cannot mix their questions.
        await tx.quiz.update({
          where: { id: quizId },
          data: { title: input.title, passMark: input.passMark },
        });
        await tx.question.deleteMany({ where: { quizId } });
        return tx.quiz.update({
          where: { id: quizId },
          data: { questions: { create: questionRows(input.questions) } },
          select: quizSelect,
        });
      });
    },

    async remove(quizId) {
      await db.quiz.update({ where: { id: quizId }, data: { removedAt: new Date() } });
    },

    async addAttempt(attempt) {
      await db.quizAttempt.create({ data: attempt });
    },
  };
}
