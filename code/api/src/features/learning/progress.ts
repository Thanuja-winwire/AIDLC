import type { Progress } from '../../types';
import type { AttemptRecord } from './learningRepository';

/** Best score and whether any attempt passed. A stored pass stays valid after quiz edits. */
export function quizStanding(
  quizId: string,
  attempts: AttemptRecord[],
): { bestScore: number | null; passed: boolean } {
  const own = attempts.filter((attempt) => attempt.quizId === quizId);
  return {
    bestScore: own.length ? Math.max(...own.map((attempt) => attempt.scorePercent)) : null,
    passed: own.some((attempt) => attempt.passed),
  };
}

/** Counts only current lessons and quizzes. */
export function computeProgress(input: {
  lessonIds: string[];
  quizIds: string[];
  completedLessonIds: string[];
  attempts: AttemptRecord[];
  certified: boolean;
}): Progress {
  const done = new Set(input.completedLessonIds);
  const completedLessons = input.lessonIds.filter((id) => done.has(id)).length;
  const totalLessons = input.lessonIds.length;
  return {
    completedLessons,
    totalLessons,
    passedQuizzes: input.quizIds.filter((id) => quizStanding(id, input.attempts).passed).length,
    totalQuizzes: input.quizIds.length,
    percent: totalLessons ? Math.floor((completedLessons * 100) / totalLessons) : 0,
    completed: input.certified,
  };
}

export function isEligible(progress: Progress): boolean {
  return (
    progress.totalLessons > 0 &&
    progress.completedLessons === progress.totalLessons &&
    progress.passedQuizzes === progress.totalQuizzes
  );
}
