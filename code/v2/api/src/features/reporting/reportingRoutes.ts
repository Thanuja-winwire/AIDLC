import { Router } from 'express';
import {
  actorOf,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import type { ReportingService } from './reportingService';

export function reportingRoutes(
  reporting: ReportingService,
  sessions: SessionAuthenticator,
): Router {
  const router = Router();
  const instructor = [requireAuth(sessions), requireRole('INSTRUCTOR')];

  router.get('/manage/courses/:courseId/progress', ...instructor, async (req, res) => {
    res.json(await reporting.courseProgress(actorOf(res), param(req, 'courseId')));
  });

  return router;
}
