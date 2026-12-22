import type { Request, Response, NextFunction } from 'express';
import { AppError, validationError } from '../errors';

/** Errors from the body parser carry a 4xx status and a `type`. */
function isBodyError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const { status, type } = error as { status?: unknown; type?: unknown };
  return typeof type === 'string' && typeof status === 'number' && status >= 400 && status < 500;
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  let known: AppError;
  if (error instanceof AppError) {
    known = error;
  } else if (isBodyError(error)) {
    known = validationError('The request body could not be read');
  } else {
    console.error(error);
    known = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again');
  }

  const { status, code, message, fields } = known;
  res.status(status).json({ error: { code, message, fields } });
}
