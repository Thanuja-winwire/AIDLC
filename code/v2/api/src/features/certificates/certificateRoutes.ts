import { Router } from 'express';
import {
  actorOf,
  param,
  requireAuth,
  requireRole,
  SessionAuthenticator,
} from '../../middleware/accessControl';
import type { CertificateService } from './certificateService';

export function certificateRoutes(
  certificates: CertificateService,
  sessions: SessionAuthenticator,
): Router {
  const router = Router();
  const learner = [requireAuth(sessions), requireRole('LEARNER')];

  router.get('/me/certificates', ...learner, async (_req, res) => {
    res.json({ certificates: await certificates.listForLearner(actorOf(res).id) });
  });

  router.get('/certificates/:certificateId/pdf', ...learner, async (req, res) => {
    const { number, content } = await certificates.pdf(
      actorOf(res).id,
      param(req, 'certificateId'),
    );
    res
      .type('application/pdf')
      .set('Content-Disposition', `attachment; filename="certificate-${number}.pdf"`)
      .send(content);
  });

  return router;
}
