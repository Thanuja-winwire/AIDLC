import { Router } from 'express';
import {
  actorOf,
  jsonBody,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import { attemptSchema, parseInput, quizSchema } from '../../validation';
import type { QuizService } from './quizService';

export function quizRoutes(quizzes: QuizService, sessions: SessionAuthenticator): Router {
  const router = Router();
  const auth = requireAuth(sessions);
  const staff = [auth, requireRole('INSTRUCTOR', 'ADMIN')];
  const learner = [auth, requireRole('LEARNER')];

  router.post('/manage/courses/:courseId/quizzes', ...staff, jsonBody, async (req, res) => {
    const input = parseInput(quizSchema, req.body);
    const quiz = await quizzes.create(actorOf(res), param(req, 'courseId'), input);
    res.status(201).json({ quiz });
  });

  router.put('/manage/courses/:courseId/quizzes/:quizId', ...staff, jsonBody, async (req, res) => {
    const input = parseInput(quizSchema, req.body);
    const quiz = await quizzes.replace(
      actorOf(res),
      param(req, 'courseId'),
      param(req, 'quizId'),
      input,
    );
    res.json({ quiz });
  });

  router.delete('/manage/courses/:courseId/quizzes/:quizId', ...staff, async (req, res) => {
    await quizzes.remove(actorOf(res), param(req, 'courseId'), param(req, 'quizId'));
    res.status(204).end();
  });

  router.get('/courses/:courseId/quizzes/:quizId', ...learner, async (req, res) => {
    const quiz = await quizzes.getForLearner(
      actorOf(res).id,
      param(req, 'courseId'),
      param(req, 'quizId'),
    );
    res.json({ quiz });
  });

  router.post(
    '/courses/:courseId/quizzes/:quizId/attempts',
    ...learner,
    jsonBody,
    async (req, res) => {
      const { answers } = parseInput(attemptSchema, req.body);
      const outcome = await quizzes.submit(
        actorOf(res).id,
        param(req, 'courseId'),
        param(req, 'quizId'),
        answers,
      );
      res.status(201).json(outcome);
    },
  );

  return router;
}
