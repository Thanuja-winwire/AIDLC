import { CookieOptions, Response, Router } from 'express';
import { Config, SESSION_COOKIE, SESSION_LIFETIME_MS } from '../../config';
import { currentUser, jsonBody, readSessionToken, requireAuth } from '../../middleware/accessControl';
import { loginSchema, parseInput, registerSchema } from '../../validation';
import type { AccountService } from './accountService';

export function accountRoutes(
  accounts: AccountService,
  config: Pick<Config, 'isProduction'>,
): Router {
  const router = Router();
  const cookie: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
  };
  const setSession = (res: Response, token: string) =>
    res.cookie(SESSION_COOKIE, token, { ...cookie, maxAge: SESSION_LIFETIME_MS });

  router.post('/auth/register', jsonBody, async (req, res) => {
    const { user, token } = await accounts.register(parseInput(registerSchema, req.body));
    setSession(res, token);
    res.status(201).json({ user });
  });

  router.post('/auth/login', jsonBody, async (req, res) => {
    const { user, token } = await accounts.login(parseInput(loginSchema, req.body));
    setSession(res, token);
    res.json({ user });
  });

  router.post('/auth/logout', requireAuth(accounts), async (req, res) => {
    await accounts.logout(readSessionToken(req));
    res.clearCookie(SESSION_COOKIE, cookie);
    res.status(204).end();
  });

  router.get('/auth/me', requireAuth(accounts), (_req, res) => {
    res.json({ user: currentUser(res) });
  });

  return router;
}
