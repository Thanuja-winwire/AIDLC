import { z } from 'zod';
import { errors } from './errors';

const text = (max: number) =>
  z
    .string({ required_error: 'Required', invalid_type_error: 'Must be text' })
    .trim()
    .min(1, 'Required')
    .max(max, `Must be ${max} characters or fewer`);

const email = z
  .string({ required_error: 'Required', invalid_type_error: 'Must be text' })
  .trim()
  .toLowerCase()
  .max(254, 'Must be 254 characters or fewer')
  .email('Enter a valid email address');

// Not trimmed. bcrypt ignores anything beyond 72 bytes, so longer passwords are refused.
const newPassword = z
  .string({ required_error: 'Required', invalid_type_error: 'Must be text' })
  .min(8, 'Use at least 8 characters')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password is too long');

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export const registerSchema = z.object({
  name: text(100),
  email,
  password: newPassword,
});

// Sign-in does not apply the password rules: any wrong value gives INVALID_CREDENTIALS.
export const loginSchema = z.object({
  email: text(254).toLowerCase(),
  password: z.string({ required_error: 'Required' }).min(1, 'Required'),
});

export const createStaffSchema = registerSchema.extend({
  role: z.enum(['INSTRUCTOR', 'ADMIN'], {
    errorMap: () => ({ message: 'Choose Instructor or Administrator' }),
  }),
});

export const updateUserSchema = z.object({
  name: text(100).optional(),
  email: email.optional(),
});

export const courseSchema = z.object({
  title: text(150),
  description: text(2000),
});

export const courseUpdateSchema = courseSchema.partial();

export const lessonSchema = z.object({
  title: text(150),
  content: text(20000),
  videoUrl: z
    .string()
    .trim()
    .max(2048, 'Must be 2048 characters or fewer')
    .refine(isHttpUrl, 'Enter an http or https link')
    .nullable()
    .default(null),
});

export const lessonOrderSchema = z.object({
  lessonIds: z.array(z.string().min(1)),
});

const optionSchema = z.object({
  text: text(300),
  isCorrect: z.boolean(),
});

const questionSchema = z.object({
  text: text(500),
  options: z
    .array(optionSchema)
    .min(2, 'Add at least 2 options')
    .max(6, 'Use 6 options or fewer')
    .refine(
      (options) => options.filter((option) => option.isCorrect).length === 1,
      'Mark exactly one option as correct',
    ),
});

export const quizSchema = z.object({
  title: text(150),
  passMark: z
    .number()
    .int('Must be a whole number')
    .min(1, 'Must be at least 1')
    .max(100, 'Must be 100 or less')
    .default(70),
  questions: z
    .array(questionSchema)
    .min(1, 'Add at least one question')
    .max(50, 'Use 50 questions or fewer'),
});

// Whether the answers match the current questions is a quiz rule, checked by the service.
export const attemptSchema = z.object({
  answers: z.array(z.object({ questionId: z.string().min(1), optionId: z.string().min(1) })),
});

/** Returns the cleaned input (unknown fields dropped) or throws VALIDATION_ERROR. */
export function parseInput<S extends z.ZodTypeAny>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const name = issue.path.join('.') || 'body';
    fields[name] ??= issue.message;
  }
  throw errors.validation(fields);
}
