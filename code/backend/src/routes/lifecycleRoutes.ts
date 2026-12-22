import { Router } from 'express';
import { validateBody } from '../middleware/validate';
import * as lifecycle from '../services/lifecycleService';
import { finalSchema, reviewSchema } from '../validation/schemas';

/** Mounted at /api/decisions, behind requireUser. */
export const lifecycleRoutes = Router();

lifecycleRoutes.post('/:id/final', validateBody(finalSchema), async (req, res) => {
  const decision = await lifecycle.decide(res.locals.userId, String(req.params.id), req.body);
  res.json({ decision });
});

lifecycleRoutes.post('/:id/reopen', async (req, res) => {
  const decision = await lifecycle.reopen(res.locals.userId, String(req.params.id));
  res.json({ decision });
});

lifecycleRoutes.post('/:id/review', validateBody(reviewSchema), async (req, res) => {
  const decision = await lifecycle.recordReview(res.locals.userId, String(req.params.id), req.body);
  res.json({ decision });
});
