import type { ErrorRequestHandler } from 'express';
import { AppError, errors } from '../errors';

/** The JSON body parser reports bad input with a `type` and a 4xx `status`. */
function isBodyError(error: unknown): boolean {
  const { type, status } = (error ?? {}) as { type?: unknown; status?: unknown };
  return typeof type === 'string' && typeof status === 'number' && status < 500;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let known: AppError;
  if (error instanceof AppError) {
    known = error;
  } else if (isBodyError(error)) {
    known = errors.validation({ body: 'The request body could not be read' });
  } else {
    console.error(error);
    known = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
  }

  const { status, code, message, fields } = known;
  res.status(status).json({ error: { code, message, fields } });
};
