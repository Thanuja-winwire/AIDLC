import { Router } from 'express';
import { validateBody } from '../middleware/validate';
import * as decisionService from '../services/decisionService';
import { decisionCreateSchema, decisionUpdateSchema } from '../validation/schemas';

/** Mounted at /api/decisions, behind requireUser. */
export const decisionRoutes = Router();

decisionRoutes.get('/', async (_req, res) => {
  res.json({ decisions: await decisionService.list(res.locals.userId) });
});

decisionRoutes.post('/', validateBody(decisionCreateSchema), async (req, res) => {
  const decision = await decisionService.create(res.locals.userId, req.body);
  res.status(201).json({ decision });
});

decisionRoutes.get('/:id', async (req, res) => {
  const decision = await decisionService.get(res.locals.userId, String(req.params.id));
  res.json({ decision });
});

decisionRoutes.patch('/:id', validateBody(decisionUpdateSchema), async (req, res) => {
  const decision = await decisionService.update(res.locals.userId, String(req.params.id), req.body);
  res.json({ decision });
});

decisionRoutes.delete('/:id', async (req, res) => {
  await decisionService.remove(res.locals.userId, String(req.params.id));
  res.status(204).end();
});
