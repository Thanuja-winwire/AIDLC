import { describe, expect, it } from 'vitest';
import { scoreOptions } from '../src/services/scoring';

const criteria = [
  { id: 'cost', name: 'Cost', weight: 5 },
  { id: 'risk', name: 'Risk', weight: 3 },
];

describe('scoreOptions', () => {
  it('weights ratings and marks the highest complete option', () => {
    const scores = scoreOptions(criteria, [
      { id: 'a', ratings: { cost: 4, risk: 2 } },
      { id: 'b', ratings: { cost: 2, risk: 5 } },
      { id: 'c', ratings: { cost: 5 } },
    ]);

    expect(scores).toEqual([
      { id: 'a', total: 26, percentage: 65, complete: true, isHighest: true },
      { id: 'b', total: 25, percentage: 63, complete: true, isHighest: false },
      { id: 'c', total: 25, percentage: null, complete: false, isHighest: false },
    ]);
  });

  it('marks every option tied on the highest total', () => {
    const scores = scoreOptions(criteria, [
      { id: 'a', ratings: { cost: 3, risk: 3 } },
      { id: 'b', ratings: { cost: 3, risk: 3 } },
    ]);

    expect(scores.map((score) => score.isHighest)).toEqual([true, true]);
  });

  it('never marks an incomplete option, even with the largest total', () => {
    const scores = scoreOptions(criteria, [
      { id: 'partial', ratings: { cost: 5 } },
      { id: 'full', ratings: { cost: 1, risk: 1 } },
    ]);

    expect(scores.map((score) => score.isHighest)).toEqual([false, true]);
  });

  it('treats every option as incomplete when there are no criteria', () => {
    expect(scoreOptions([], [{ id: 'a', ratings: {} }])).toEqual([
      { id: 'a', total: 0, percentage: null, complete: false, isHighest: false },
    ]);
  });
});
