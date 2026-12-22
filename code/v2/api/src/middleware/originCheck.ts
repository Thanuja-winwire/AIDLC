import type { RequestHandler } from 'express';
import { errors } from '../errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Refuses state-changing requests that do not come from the web application. */
export function originCheck(webOrigin: string): RequestHandler {
  return (req, _res, next) => {
    if (!SAFE_METHODS.has(req.method) && req.get('origin') !== webOrigin) {
      throw errors.forbidden();
    }
    next();
  };
}
