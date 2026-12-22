import { errors } from '../../errors';
import type { Answer, LearnerQuiz, ManagedQuiz } from '../../types';

/** The quiz with its answer key, for the course owner and administrators only. */
export function toManagedQuiz({ id, title, passMark, questions }: ManagedQuiz): ManagedQuiz {
  return { id, title, passMark, questions };
}

/** The quiz without its answer key. */
export function toLearnerQuiz({ id, title, passMark, questions }: ManagedQuiz): LearnerQuiz {
  return {
    id,
    title,
    passMark,
    questions: questions.map((question) => ({
      id: question.id,
      text: question.text,
      options: question.options.map((option) => ({ id: option.id, text: option.text })),
    })),
  };
}

export function gradeAttempt(
  quiz: ManagedQuiz,
  answers: Answer[],
): { scorePercent: number; passed: boolean } {
  const questions = new Map(quiz.questions.map((question) => [question.id, question]));

  // Answers that no longer match the quiz are reported before missing ones.
  for (const answer of answers) {
    const question = questions.get(answer.questionId);
    if (!question?.options.some((option) => option.id === answer.optionId)) {
      throw errors.quizChanged();
    }
  }

  const answered = new Set(answers.map((answer) => answer.questionId));
  if (answers.length !== questions.size || answered.size !== questions.size) {
    throw errors.validation({ answers: 'Answer every question once' });
  }

  const correct = answers.filter((answer) =>
    questions
      .get(answer.questionId)
      ?.options.some((option) => option.id === answer.optionId && option.isCorrect),
  ).length;
  const scorePercent = Math.floor((correct * 100) / questions.size);
  return { scorePercent, passed: scorePercent >= quiz.passMark };
}
