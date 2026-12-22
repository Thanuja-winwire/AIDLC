import { describe, expect, it } from 'vitest';
import { gradeAttempt, toLearnerQuiz } from '../src/features/quizzes/grading';
import type { ManagedQuiz } from '../src/types';

const quiz: ManagedQuiz = {
  id: 'quiz',
  title: 'Quiz',
  passMark: 66,
  questions: ['a', 'b', 'c'].map((id) => ({
    id,
    text: id,
    options: [
      { id: `${id}-right`, text: 'Right', isCorrect: true },
      { id: `${id}-wrong`, text: 'Wrong', isCorrect: false },
    ],
  })),
};

const answers = (...choices: string[]) =>
  choices.map((optionId) => ({ questionId: optionId.split('-')[0], optionId }));

describe('grading', () => {
  it('rounds the score down and passes at the pass mark', () => {
    expect(gradeAttempt(quiz, answers('a-right', 'b-right', 'c-wrong'))).toEqual({
      scorePercent: 66,
      passed: true,
    });
  });

  it('fails below the pass mark', () => {
    expect(gradeAttempt(quiz, answers('a-right', 'b-wrong', 'c-wrong'))).toEqual({
      scorePercent: 33,
      passed: false,
    });
  });

  it('requires exactly one answer for every question', () => {
    const message = 'Please check the highlighted fields.';
    expect(() => gradeAttempt(quiz, answers('a-right', 'b-right'))).toThrow(message);
    expect(() => gradeAttempt(quiz, answers('a-right', 'a-right', 'b-right'))).toThrow(message);
  });

  it('reports answers that no longer match the quiz', () => {
    expect(() => gradeAttempt(quiz, answers('z-right'))).toThrow('This quiz has changed');
    expect(() => gradeAttempt(quiz, [{ questionId: 'a', optionId: 'b-right' }])).toThrow(
      'This quiz has changed',
    );
  });

  it('removes the answer key for learners', () => {
    expect(JSON.stringify(toLearnerQuiz(quiz))).not.toContain('isCorrect');
  });
});
