import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { listDecisions } from '../api/decisions';
import type { DecisionSummary } from '../api/types';

export function useDecisions() {
  const [decisions, setDecisions] = useState<DecisionSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    listDecisions()
      .then((found) => {
        if (active) setDecisions(found);
      })
      .catch((failure: unknown) => {
        if (active) setError(errorMessage(failure));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  return { decisions, error, loading: decisions === null && error === null, reload };
}
