import { Router, type Request } from 'express';
import { validateBody } from '../middleware/validate';
import * as content from '../services/contentService';
import {
  criterionCreateSchema,
  criterionUpdateSchema,
  optionSchema,
  pointCreateSchema,
  pointUpdateSchema,
  ratingSchema,
} from '../validation/schemas';

/** Mounted at /api/decisions, behind requireUser. */
export const contentRoutes = Router();

const param = (req: Request, name: string) => String(req.params[name]);

contentRoutes.post('/:id/options', validateBody(optionSchema), async (req, res) => {
  const decision = await content.addOption(res.locals.userId, param(req, 'id'), req.body.name);
  res.status(201).json({ decision });
});

contentRoutes.patch('/:id/options/:optionId', validateBody(optionSchema), async (req, res) => {
  const decision = await content.updateOption(
    res.locals.userId,
    param(req, 'id'),
    param(req, 'optionId'),
    req.body.name,
  );
  res.json({ decision });
});

contentRoutes.delete('/:id/options/:optionId', async (req, res) => {
  const decision = await content.removeOption(
    res.locals.userId,
    param(req, 'id'),
    param(req, 'optionId'),
  );
  res.json({ decision });
});

contentRoutes.post(
  '/:id/options/:optionId/points',
  validateBody(pointCreateSchema),
  async (req, res) => {
    const decision = await content.addPoint(
      res.locals.userId,
      param(req, 'id'),
      param(req, 'optionId'),
      req.body.type,
      req.body.text,
    );
    res.status(201).json({ decision });
  },
);

contentRoutes.patch(
  '/:id/options/:optionId/points/:pointId',
  validateBody(pointUpdateSchema),
  async (req, res) => {
    const decision = await content.updatePoint(
      res.locals.userId,
      param(req, 'id'),
      param(req, 'optionId'),
      param(req, 'pointId'),
      req.body.text,
    );
    res.json({ decision });
  },
);

contentRoutes.delete('/:id/options/:optionId/points/:pointId', async (req, res) => {
  const decision = await content.removePoint(
    res.locals.userId,
    param(req, 'id'),
    param(req, 'optionId'),
    param(req, 'pointId'),
  );
  res.json({ decision });
});

contentRoutes.post('/:id/criteria', validateBody(criterionCreateSchema), async (req, res) => {
  const decision = await content.addCriterion(
    res.locals.userId,
    param(req, 'id'),
    req.body.name,
    req.body.weight,
  );
  res.status(201).json({ decision });
});

contentRoutes.patch(
  '/:id/criteria/:criterionId',
  validateBody(criterionUpdateSchema),
  async (req, res) => {
    const decision = await content.updateCriterion(
      res.locals.userId,
      param(req, 'id'),
      param(req, 'criterionId'),
      req.body,
    );
    res.json({ decision });
  },
);

contentRoutes.delete('/:id/criteria/:criterionId', async (req, res) => {
  const decision = await content.removeCriterion(
    res.locals.userId,
    param(req, 'id'),
    param(req, 'criterionId'),
  );
  res.json({ decision });
});

contentRoutes.put(
  '/:id/options/:optionId/ratings/:criterionId',
  validateBody(ratingSchema),
  async (req, res) => {
    const decision = await content.setRating(
      res.locals.userId,
      param(req, 'id'),
      param(req, 'optionId'),
      param(req, 'criterionId'),
      req.body.value,
    );
    res.json({ decision });
  },
);
