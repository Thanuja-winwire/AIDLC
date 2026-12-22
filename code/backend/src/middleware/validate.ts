import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny } from 'zod';
import { validationError } from '../errors';

/** Checks the request body and replaces it with the cleaned values. */
export const validateBody =
  (schema: ZodTypeAny) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        // Keep the first message for each field.
        if (field !== undefined) fields[field] ??= issue.message;
      }
      throw validationError(result.error.issues[0].message, fields);
    }
    req.body = result.data;
    next();
  };
