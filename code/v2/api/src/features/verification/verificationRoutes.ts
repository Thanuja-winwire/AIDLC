import { RequestHandler, Router } from 'express';
import { limitLookups, LookupLimiter } from '../../middleware/lookupLimiter';
import type { VerificationService } from './verificationService';

const noStore: RequestHandler = (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};

/** A badly encoded value is left as it is, and then fails the number format check. */
function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function verificationRoutes(
  verification: VerificationService,
  limiter: LookupLimiter,
): Router {
  const router = Router();

  // A pattern without a named parameter: Express would otherwise reject a badly encoded number
  // before the limit and the cache header were applied.
  router.get(/^\/verify\/[^/]+\/?$/i, noStore, limitLookups(limiter), async (req, res) => {
    const number = decodeSegment(req.path.split('/')[2]);
    res.json({ certificate: await verification.verify(number) });
  });

  return router;
}
