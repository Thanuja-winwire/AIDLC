import { Router, type CookieOptions, type Response } from 'express';
import { config, SESSION_COOKIE } from '../config';
import { requireUser } from '../middleware/requireUser';
import { validateBody } from '../middleware/validate';
import * as authService from '../services/authService';
import type { SessionResult } from '../types';
import { loginSchema, registerSchema } from '../validation/schemas';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProduction,
  path: '/',
};

function sendSession(res: Response, status: number, session: SessionResult): void {
  res
    .cookie(SESSION_COOKIE, session.token, { ...cookieOptions, expires: session.expiresAt })
    .status(status)
    .json({ user: session.user });
}

export const authRoutes = Router();

authRoutes.post('/register', validateBody(registerSchema), async (req, res) => {
  sendSession(res, 201, await authService.register(req.body.email, req.body.password));
});

authRoutes.post('/login', validateBody(loginSchema), async (req, res) => {
  sendSession(res, 200, await authService.login(req.body.email, req.body.password));
});

authRoutes.post('/logout', requireUser, async (req, res) => {
  await authService.logout(req.cookies[SESSION_COOKIE]);
  res.clearCookie(SESSION_COOKIE, cookieOptions).status(204).end();
});

authRoutes.get('/me', requireUser, (_req, res) => {
  res.json({ user: res.locals.user });
});
