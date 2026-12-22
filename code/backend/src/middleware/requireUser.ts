import type { Request, Response, NextFunction } from 'express';
import { SESSION_COOKIE } from '../config';
import { unauthenticated } from '../errors';
import { resolveSession } from '../services/authService';

/** Rejects requests without a valid session and records who is signed in. */
export async function requireUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  const user = typeof token === 'string' ? await resolveSession(token) : null;
  if (!user) throw unauthenticated();
  res.locals.user = user;
  res.locals.userId = user.id;
  next();
}
