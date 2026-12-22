import { Router } from 'express';
import {
  actorOf,
  jsonBody,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import {
  courseSchema,
  courseUpdateSchema,
  lessonOrderSchema,
  lessonSchema,
  parseInput,
} from '../../validation';
import type { CourseService } from './courseService';

export function courseRoutes(courses: CourseService, sessions: SessionAuthenticator): Router {
  const router = Router();
  const auth = requireAuth(sessions);
  const staff = [auth, requireRole('INSTRUCTOR', 'ADMIN')];
  const instructor = [auth, requireRole('INSTRUCTOR')];
  const admin = [auth, requireRole('ADMIN')];

  router.get('/manage/courses', ...staff, async (_req, res) => {
    res.json({ courses: await courses.list(actorOf(res)) });
  });

  router.post('/manage/courses', ...instructor, jsonBody, async (req, res) => {
    const input = parseInput(courseSchema, req.body);
    res.status(201).json({ course: await courses.create(actorOf(res), input) });
  });

  router.get('/manage/courses/:courseId', ...staff, async (req, res) => {
    res.json({ course: await courses.get(actorOf(res), param(req, 'courseId')) });
  });

  router.patch('/manage/courses/:courseId', ...staff, jsonBody, async (req, res) => {
    const changes = parseInput(courseUpdateSchema, req.body);
    res.json({ course: await courses.update(actorOf(res), param(req, 'courseId'), changes) });
  });

  router.post('/manage/courses/:courseId/publish', ...instructor, async (req, res) => {
    res.json({ course: await courses.publish(actorOf(res), param(req, 'courseId')) });
  });

  router.post('/manage/courses/:courseId/unpublish', ...staff, async (req, res) => {
    res.json({ course: await courses.unpublish(actorOf(res), param(req, 'courseId')) });
  });

  router.delete('/manage/courses/:courseId', ...admin, async (req, res) => {
    await courses.remove(actorOf(res), param(req, 'courseId'));
    res.status(204).end();
  });

  router.post('/manage/courses/:courseId/lessons', ...staff, jsonBody, async (req, res) => {
    const input = parseInput(lessonSchema, req.body);
    const lesson = await courses.addLesson(actorOf(res), param(req, 'courseId'), input);
    res.status(201).json({ lesson });
  });

  router.patch(
    '/manage/courses/:courseId/lessons/:lessonId',
    ...staff,
    jsonBody,
    async (req, res) => {
      const input = parseInput(lessonSchema, req.body);
      const lesson = await courses.updateLesson(
        actorOf(res),
        param(req, 'courseId'),
        param(req, 'lessonId'),
        input,
      );
      res.json({ lesson });
    },
  );

  router.delete('/manage/courses/:courseId/lessons/:lessonId', ...staff, async (req, res) => {
    await courses.removeLesson(actorOf(res), param(req, 'courseId'), param(req, 'lessonId'));
    res.status(204).end();
  });

  router.put('/manage/courses/:courseId/lesson-order', ...staff, jsonBody, async (req, res) => {
    const { lessonIds } = parseInput(lessonOrderSchema, req.body);
    const lessons = await courses.reorderLessons(actorOf(res), param(req, 'courseId'), lessonIds);
    res.json({ lessons });
  });

  return router;
}
