import { z } from 'zod';
import { localToday } from '../services/reviewState';

const SHORT_TEXT = 200;
const LONG_TEXT = 2000;
const PASSWORD_MAX_BYTES = 72;

const requiredString = (label: string) =>
  z.string({ required_error: `${label} is required`, invalid_type_error: `${label} must be text` });

const requiredText = (label: string, max: number) =>
  requiredString(label)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

/** Absent stays absent; empty text or null is stored as null. */
const optionalText = (label: string) =>
  z
    .string({ invalid_type_error: `${label} must be text` })
    .trim()
    .max(LONG_TEXT, `${label} must be at most ${LONG_TEXT} characters`)
    .nullable()
    .optional()
    .transform((value) => (value === '' ? null : value));

const oneToFive = (label: string) => {
  const message = `${label} must be a whole number from 1 to 5`;
  return z
    .number({ required_error: `${label} is required`, invalid_type_error: message })
    .int(message)
    .min(1, message)
    .max(5, message);
};

const email = requiredString('Email')
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email must be at most 254 characters')
  .email('Enter a valid email address');

export const registerSchema = z.object({
  email,
  password: requiredString('Password')
    .min(8, 'Password must be at least 8 characters')
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= PASSWORD_MAX_BYTES,
      'Password is too long (at most 72 bytes)',
    ),
});

export const loginSchema = z.object({
  email,
  password: requiredString('Password').min(1, 'Password is required'),
});

export const decisionCreateSchema = z.object({
  title: requiredText('Title', SHORT_TEXT),
  description: optionalText('Description'),
});

export const decisionUpdateSchema = z
  .object({
    title: requiredText('Title', SHORT_TEXT).optional(),
    description: optionalText('Description'),
  })
  .refine(
    (value) => value.title !== undefined || value.description !== undefined,
    'Provide at least one field to change',
  );

export const optionSchema = z.object({ name: requiredText('Option name', SHORT_TEXT) });

export const pointCreateSchema = z.object({
  type: z.enum(['pro', 'con'], { errorMap: () => ({ message: 'Type must be pro or con' }) }),
  text: requiredText('Text', LONG_TEXT),
});

export const pointUpdateSchema = z.object({ text: requiredText('Text', LONG_TEXT) });

export const criterionCreateSchema = z.object({
  name: requiredText('Criterion name', SHORT_TEXT),
  weight: oneToFive('Weight'),
});

export const criterionUpdateSchema = z
  .object({
    name: requiredText('Criterion name', SHORT_TEXT).optional(),
    weight: oneToFive('Weight').optional(),
  })
  .refine(
    (value) => value.name !== undefined || value.weight !== undefined,
    'Provide at least one field to change',
  );

export const ratingSchema = z.object({ value: oneToFive('Rating') });

const reviewDate = requiredString('Review date')
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Review date must be in YYYY-MM-DD format')
  .refine((value) => {
    // Rejects impossible dates such as 2027-02-30, which Date would roll over.
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
  }, 'Review date is not a real date')
  .refine((value) => value >= localToday(), 'Review date must be today or later');

export const finalSchema = z.object({
  optionId: requiredString('Option').min(1, 'Choose an option'),
  rationale: optionalText('Rationale'),
  reviewDate,
});

export const reviewSchema = z.object({
  outcome: requiredText('Outcome', LONG_TEXT),
  successRating: oneToFive('Success rating'),
  lessons: optionalText('Lessons'),
});
