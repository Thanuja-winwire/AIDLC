import type { Criterion } from '../types';

export const MAX_RATING = 5;

export type RatedOption = { id: string; ratings: Record<string, number> };

export type OptionScore = {
  id: string;
  total: number;
  percentage: number | null;
  complete: boolean;
  isHighest: boolean;
};

/**
 * Weighted scoring. An option's total is the sum of weight x rating over the
 * criteria it is rated on. Only options rated on every criterion get a
 * percentage and can be marked highest; ties are all marked.
 */
export function scoreOptions(criteria: Criterion[], options: RatedOption[]): OptionScore[] {
  const maximum = MAX_RATING * criteria.reduce((sum, criterion) => sum + criterion.weight, 0);

  const scored = options.map((option) => {
    let total = 0;
    let rated = 0;
    for (const criterion of criteria) {
      const value = option.ratings[criterion.id];
      if (value !== undefined) {
        total += criterion.weight * value;
        rated += 1;
      }
    }
    const complete = criteria.length > 0 && rated === criteria.length;
    return {
      id: option.id,
      total,
      percentage: complete ? Math.round((total * 100) / maximum) : null,
      complete,
    };
  });

  const completeTotals = scored.filter((score) => score.complete).map((score) => score.total);
  const best = completeTotals.length > 0 ? Math.max(...completeTotals) : null;

  return scored.map((score) => ({ ...score, isHighest: score.complete && score.total === best }));
}
