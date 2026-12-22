import { describe, expect, it } from 'vitest';
import { AppError } from '../src/errors';
import {
  lessonSchema,
  loginSchema,
  parseInput,
  quizSchema,
  registerSchema,
} from '../src/validation';

function fieldsFrom(run: () => unknown): Record<string, string> {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    const appError = error as AppError;
    expect(appError.status).toBe(400);
    expect(appError.code).toBe('VALIDATION_ERROR');
    return appError.fields ?? {};
  }
  throw new Error('Expected validation to fail');
}

const option = (isCorrect: boolean) => ({ text: 'An answer', isCorrect });
const quiz = (options = [option(true), option(false)]) => ({
  title: 'Check your knowledge',
  questions: [{ text: 'Which one?', options }],
});

describe('registration input', () => {
  const valid = { name: 'Ada Learner', email: 'ada@example.com', password: 'longenough' };

  it('trims text, lower-cases the email and drops unknown fields', () => {
    const result = parseInput(registerSchema, {
      name: '  Ada Learner ',
      email: ' Ada@Example.COM ',
      password: '  spaced  ',
      role: 'ADMIN',
    });

    expect(result).toEqual({
      name: 'Ada Learner',
      email: 'ada@example.com',
      password: '  spaced  ',
    });
  });

  it('reports every invalid field', () => {
    const fields = fieldsFrom(() =>
      parseInput(registerSchema, { name: '   ', email: 'nope', password: 'short' }),
    );

    expect(Object.keys(fields).sort()).toEqual(['email', 'name', 'password']);
  });

  it('refuses a password longer than 72 bytes', () => {
    const fields = fieldsFrom(() =>
      parseInput(registerSchema, { ...valid, password: 'é'.repeat(37) }),
    );

    expect(fields).toHaveProperty('password');
  });

  it('reports a missing body', () => {
    expect(fieldsFrom(() => parseInput(registerSchema, undefined))).toHaveProperty('body');
  });
});

describe('sign-in input', () => {
  it('accepts a short password so that it fails as incorrect credentials', () => {
    const result = parseInput(loginSchema, { email: 'A@b.com', password: 'x' });

    expect(result).toEqual({ email: 'a@b.com', password: 'x' });
  });
});

describe('lesson input', () => {
  const lesson = { title: 'Welcome', content: 'Hello' };

  it('treats a missing video link as null', () => {
    expect(parseInput(lessonSchema, lesson).videoUrl).toBeNull();
  });

  it('accepts only http and https links', () => {
    expect(
      parseInput(lessonSchema, { ...lesson, videoUrl: 'https://example.com/v' }).videoUrl,
    ).toBe('https://example.com/v');
    expect(
      fieldsFrom(() => parseInput(lessonSchema, { ...lesson, videoUrl: 'javascript:alert(1)' })),
    ).toHaveProperty('videoUrl');
  });
});

describe('quiz input', () => {
  it('defaults the pass mark to 70', () => {
    expect(parseInput(quizSchema, quiz()).passMark).toBe(70);
  });

  it.each([0, 101, 70.5])('refuses a pass mark of %s', (passMark) => {
    expect(fieldsFrom(() => parseInput(quizSchema, { ...quiz(), passMark }))).toHaveProperty(
      'passMark',
    );
  });

  it.each([
    ['no correct option', [option(false), option(false)]],
    ['two correct options', [option(true), option(true)]],
    ['only one option', [option(true)]],
    ['seven options', [option(true), ...Array.from({ length: 6 }, () => option(false))]],
  ])('refuses a question with %s', (_case, options) => {
    expect(fieldsFrom(() => parseInput(quizSchema, quiz(options)))).toHaveProperty(
      'questions.0.options',
    );
  });

  it('refuses a quiz with no questions', () => {
    expect(
      fieldsFrom(() => parseInput(quizSchema, { title: 'Empty', questions: [] })),
    ).toHaveProperty('questions');
  });
});
