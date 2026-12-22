import type { ManagedQuiz, QuizInput } from '../api/types';

/** The quiz builder's editable state. `key` gives each row a stable identity while rows move. */
export interface OptionForm {
  key: number;
  text: string;
}

export interface QuestionForm {
  key: number;
  text: string;
  options: OptionForm[];
  correctKey: number;
}

export interface QuizForm {
  title: string;
  passMark: string;
  questions: QuestionForm[];
}

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;
export const MAX_QUESTIONS = 50;
const DEFAULT_PASS_MARK = 70;

let lastKey = 0;
const nextKey = () => (lastKey += 1);

export const newOption = (text = ''): OptionForm => ({ key: nextKey(), text });

export function newQuestion(): QuestionForm {
  const options = [newOption(), newOption()];
  return { key: nextKey(), text: '', options, correctKey: options[0].key };
}

export function toForm(quiz: ManagedQuiz | null): QuizForm {
  if (!quiz) {
    return { title: '', passMark: String(DEFAULT_PASS_MARK), questions: [newQuestion()] };
  }
  return {
    title: quiz.title,
    passMark: String(quiz.passMark),
    questions: quiz.questions.map((question) => {
      const options = question.options.map((option) => newOption(option.text));
      const correct = question.options.findIndex((option) => option.isCorrect);
      return {
        key: nextKey(),
        text: question.text,
        options,
        correctKey: options[Math.max(correct, 0)].key,
      };
    }),
  };
}

/** Removing the correct option moves the mark to the first one left, so one is always marked. */
export function removeOption(question: QuestionForm, key: number): QuestionForm {
  const options = question.options.filter((option) => option.key !== key);
  const correctKey = question.correctKey === key ? options[0].key : question.correctKey;
  return { ...question, options, correctKey };
}

export function toInput(form: QuizForm): QuizInput {
  return {
    title: form.title,
    passMark: form.passMark.trim() === '' ? DEFAULT_PASS_MARK : Number(form.passMark),
    questions: form.questions.map((question) => ({
      text: question.text,
      options: question.options.map((option) => ({
        text: option.text,
        isCorrect: option.key === question.correctKey,
      })),
    })),
  };
}
