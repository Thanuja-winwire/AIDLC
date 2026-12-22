export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN_ORIGIN'
  | 'NOT_FOUND'
  | 'EMAIL_TAKEN'
  | 'INVALID_STATUS'
  | 'INTERNAL_ERROR';

/** An expected failure that is safe to show to the caller. */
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

export const validationError = (message: string, fields?: Record<string, string>) =>
  new AppError(400, 'VALIDATION_ERROR', message, fields);

export const unauthenticated = () => new AppError(401, 'UNAUTHENTICATED', 'Please sign in to continue');

export const invalidCredentials = () =>
  new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');

export const forbiddenOrigin = () =>
  new AppError(403, 'FORBIDDEN_ORIGIN', 'This request came from an unexpected origin');

export const notFound = (what = 'Decision') => new AppError(404, 'NOT_FOUND', `${what} not found`);

export const emailTaken = () => new AppError(409, 'EMAIL_TAKEN', 'That email is already registered');

export const invalidStatus = (message: string) => new AppError(409, 'INVALID_STATUS', message);
