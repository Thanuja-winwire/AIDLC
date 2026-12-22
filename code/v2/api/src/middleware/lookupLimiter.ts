import type { RequestHandler } from 'express';
import { errors } from '../errors';

export const LOOKUP_LIMIT = 10;
export const LOOKUP_WINDOW_MS = 60_000;

export type LookupDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/**
 * A sliding-window limit per client address. Counts are held in memory, so they reset on restart
 * and are not shared between API instances.
 */
export function createLookupLimiter(now: () => Date) {
  const lookups = new Map<string, number[]>();
  let sweptAt = 0;

  /** Forgets addresses with no recent lookups, at most once per period. */
  function sweep(time: number): void {
    if (time - sweptAt < LOOKUP_WINDOW_MS) return;
    sweptAt = time;
    for (const [address, times] of lookups) {
      if (time - times[times.length - 1] >= LOOKUP_WINDOW_MS) lookups.delete(address);
    }
  }

  return {
    /** Records the lookup if it is allowed. Refused lookups are not counted. */
    take(address: string): LookupDecision {
      const time = now().getTime();
      sweep(time);

      const recent = (lookups.get(address) ?? []).filter((at) => time - at < LOOKUP_WINDOW_MS);
      const allowed = recent.length < LOOKUP_LIMIT;
      if (allowed) recent.push(time);
      lookups.set(address, recent);

      if (allowed) return { allowed: true };
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((recent[0] + LOOKUP_WINDOW_MS - time) / 1000),
      };
    },

    /** Number of addresses currently remembered. */
    size: () => lookups.size,
  };
}

export type LookupLimiter = ReturnType<typeof createLookupLimiter>;

export function limitLookups(limiter: LookupLimiter): RequestHandler {
  return (req, res, next) => {
    const decision = limiter.take(req.ip ?? 'unknown');
    if (decision.allowed) {
      next();
      return;
    }
    res.set('Retry-After', String(decision.retryAfterSeconds));
    next(errors.rateLimited());
  };
}
