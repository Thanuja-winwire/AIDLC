import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, errorMessage, fieldErrors } from '../api/client';
import { getDecision } from '../api/decisions';
import type { DecisionDetail } from '../api/types';

/** Applies a change on the server and shows the decision it returns. */
export type Mutate = (change: () => Promise<DecisionDetail>) => Promise<void>;

export function useDecision(id: string) {
  const [decision, setDecision] = useState<DecisionDetail | null>(null);
  const [error, setError] = useState<ApiError | string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    setError(null);
    getDecision(id)
      .then((found) => {
        if (active) setDecision(found);
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof ApiError ? failure : errorMessage(failure));
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  // Changes run one at a time, so an older response can never overwrite a newer one.
  const mutate = useCallback<Mutate>(
    (change) => {
      const next = queue.current.then(async () => {
        try {
          setDecision(await change());
        } catch (failure) {
          // The decision changed elsewhere, so fetch what is really there.
          if (failure instanceof ApiError && (failure.code === 'INVALID_STATUS' || failure.code === 'NOT_FOUND')) {
            reload();
          }
          throw failure;
        }
      });
      queue.current = next.catch(() => undefined);
      return next;
    },
    [reload],
  );

  return {
    decision,
    error: typeof error === 'string' ? error : (error?.message ?? null),
    missing: error instanceof ApiError && error.code === 'NOT_FOUND',
    reload,
    mutate,
  };
}

/** Saving and error state for one form or group of controls. */
export function useSave() {
  const [pending, setPending] = useState(0);
  const [failure, setFailure] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);

  const run = useCallback(async (work: () => Promise<unknown>): Promise<boolean> => {
    setPending((count) => count + 1);
    setFailure(null);
    try {
      await work();
      setSaved(true);
      return true;
    } catch (caught) {
      setFailure(caught);
      return false;
    } finally {
      setPending((count) => count - 1);
    }
  }, []);

  return {
    run,
    saving: pending > 0,
    saved,
    error: failure === null ? null : errorMessage(failure),
    fields: fieldErrors(failure),
  };
}
