import { Router } from 'express';
import {
  actorOf,
  jsonBody,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import { createStaffSchema, parseInput, updateUserSchema } from '../../validation';
import type { UserService } from './userService';

export function userRoutes(users: UserService, sessions: SessionAuthenticator): Router {
  const router = Router();
  const admin = [requireAuth(sessions), requireRole('ADMIN')];

  router.get('/admin/users', ...admin, async (_req, res) => {
    res.json({ users: await users.list() });
  });

  router.post('/admin/users', ...admin, jsonBody, async (req, res) => {
    const user = await users.createStaff(parseInput(createStaffSchema, req.body));
    res.status(201).json({ user });
  });

  router.patch('/admin/users/:userId', ...admin, jsonBody, async (req, res) => {
    const changes = parseInput(updateUserSchema, req.body);
    res.json({ user: await users.update(param(req, 'userId'), changes) });
  });

  router.post('/admin/users/:userId/deactivate', ...admin, async (req, res) => {
    res.json({ user: await users.deactivate(actorOf(res), param(req, 'userId')) });
  });

  return router;
}
