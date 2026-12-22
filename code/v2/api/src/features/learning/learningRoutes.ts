import { Router } from 'express';
import {
  actorOf,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import type { LearningService } from './learningService';

export function learningRoutes(learning: LearningService, sessions: SessionAuthenticator): Router {
  const router = Router();
  const learner = [requireAuth(sessions), requireRole('LEARNER')];

  router.get('/catalog', ...learner, async (_req, res) => {
    res.json({ courses: await learning.catalog(actorOf(res).id) });
  });

  router.get('/courses/:courseId', ...learner, async (req, res) => {
    res.json({ course: await learning.courseDetail(actorOf(res).id, param(req, 'courseId')) });
  });

  router.post('/courses/:courseId/enrollment', ...learner, async (req, res) => {
    const { enrollment, created } = await learning.enroll(actorOf(res).id, param(req, 'courseId'));
    res.status(created ? 201 : 200).json({ enrollment });
  });

  router.get('/me/courses', ...learner, async (_req, res) => {
    res.json({ courses: await learning.myCourses(actorOf(res).id) });
  });

  router.get('/courses/:courseId/learn', ...learner, async (req, res) => {
    res.json({ course: await learning.learnView(actorOf(res).id, param(req, 'courseId')) });
  });

  router.put('/courses/:courseId/lessons/:lessonId/completion', ...learner, async (req, res) => {
    res.json(
      await learning.completeLesson(
        actorOf(res).id,
        param(req, 'courseId'),
        param(req, 'lessonId'),
      ),
    );
  });

  return router;
}
