import type { Request, Response, NextFunction } from 'express';
import { config } from '../config';
import { forbiddenOrigin } from '../errors';

const READ_ONLY = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Browsers send an Origin header with every change, so a change from another
 * site is refused. Requests without the header are not from a browser page.
 */
export function originCheck(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.get('origin');
  if (!READ_ONLY.has(req.method) && origin !== undefined && origin !== config.appOrigin) {
    throw forbiddenOrigin();
  }
  next();
}
