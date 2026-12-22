export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'NOT_ENROLLED'
  | 'NOT_FOUND'
  | 'EMAIL_TAKEN'
  | 'NO_LESSONS'
  | 'QUIZ_CHANGED'
  | 'CANNOT_DEACTIVATE_SELF'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

/** An expected failure, returned to the client as `{ error: { code, message, fields? } }`. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errors = {
  validation: (fields: Record<string, string>) =>
    new AppError(400, 'VALIDATION_ERROR', 'Please check the highlighted fields.', fields),
  unauthenticated: () => new AppError(401, 'UNAUTHENTICATED', 'Please sign in to continue.'),
  invalidCredentials: () => new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'),
  forbidden: () => new AppError(403, 'FORBIDDEN', 'You do not have permission to do that.'),
  notEnrolled: () => new AppError(403, 'NOT_ENROLLED', 'Enroll in this course to continue.'),
  notFound: (what = 'Item') => new AppError(404, 'NOT_FOUND', `${what} not found.`),
  emailTaken: () => new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists.'),
  noLessons: (message = 'Add at least one lesson before publishing.') =>
    new AppError(409, 'NO_LESSONS', message),
  quizChanged: () =>
    new AppError(409, 'QUIZ_CHANGED', 'This quiz has changed. Reload it and try again.'),
  cannotDeactivateSelf: () =>
    new AppError(409, 'CANNOT_DEACTIVATE_SELF', 'You cannot deactivate your own account.'),
  rateLimited: () =>
    new AppError(429, 'RATE_LIMITED', 'Too many lookups. Please try again later.'),
};
