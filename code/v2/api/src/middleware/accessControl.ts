import express, { Request, RequestHandler, Response } from 'express';
import { SESSION_COOKIE } from '../config';
import { errors } from '../errors';
import type { Actor, Role, User } from '../types';

export interface SessionAuthenticator {
  authenticate(token: string | undefined): Promise<User | null>;
}

export function readSessionToken(req: Request): string | undefined {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  return typeof token === 'string' ? token : undefined;
}

export function requireAuth(sessions: SessionAuthenticator): RequestHandler {
  return async (req, res, next) => {
    const user = await sessions.authenticate(readSessionToken(req));
    if (!user) throw errors.unauthenticated();
    res.locals.user = user;
    next();
  };
}

/** Use after requireAuth. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) throw errors.forbidden();
    next();
  };
}

export function currentUser(res: Response): User {
  return res.locals.user as User;
}

export function actorOf(res: Response): Actor {
  const { id, role } = currentUser(res);
  return { id, role };
}

export function param(req: { params: object }, name: string): string {
  return String((req.params as Record<string, unknown>)[name]);
}

/** Added to each route after the access checks, so those are reported before bad input. */
export const jsonBody: RequestHandler = express.json({ limit: '1mb' });
