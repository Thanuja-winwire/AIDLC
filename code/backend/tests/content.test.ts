import { beforeEach, describe, expect, it } from 'vitest';
import {
  addCriterion,
  addOption,
  createDecision,
  resetDatabase,
  signUp,
} from './helpers';

beforeEach(resetDatabase);

describe('options, pros and cons', () => {
  it('adds, edits and removes them', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);
    const optionId = await addOption(agent, id, 'Laptop A');
    const base = `/api/decisions/${id}/options/${optionId}`;

    const added = await agent
      .post(`${base}/points`)
      .send({ type: 'pro', text: 'Light' })
      .expect(201);
    const pointId = added.body.decision.options[0].points[0].id;

    const edited = await agent
      .patch(`${base}/points/${pointId}`)
      .send({ text: 'Very light' })
      .expect(200);
    expect(edited.body.decision.options[0].points).toEqual([
      { id: pointId, type: 'pro', text: 'Very light' },
    ]);

    await agent.patch(base).send({ name: 'Laptop B' }).expect(200);
    await agent.delete(`${base}/points/${pointId}`).expect(200);
    const removed = await agent.delete(base).expect(200);
    expect(removed.body.decision.options).toEqual([]);
  });

  it("refuses an option that belongs to a different decision", async () => {
    const agent = await signUp();
    const first = await createDecision(agent, 'First');
    const second = await createDecision(agent, 'Second');
    const optionId = await addOption(agent, first, 'A');

    await agent.delete(`/api/decisions/${second}/options/${optionId}`).expect(404);
  });
});

describe('criteria, ratings and scores', () => {
  it('scores complete options and updates as ratings and criteria change', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);
    const a = await addOption(agent, id, 'A');
    const b = await addOption(agent, id, 'B');
    const cost = await addCriterion(agent, id, 'Cost', 5);
    const risk = await addCriterion(agent, id, 'Risk', 3);
    const rate = (option: string, criterion: string, value: number) =>
      agent
        .put(`/api/decisions/${id}/options/${option}/ratings/${criterion}`)
        .send({ value })
        .expect(200);

    await rate(a, cost, 1);
    await rate(a, cost, 4);
    await rate(a, risk, 2);
    const partial = await rate(b, cost, 5);
    expect(partial.body.decision.options).toMatchObject([
      { total: 26, percentage: 65, complete: true, isHighest: true },
      { total: 25, percentage: null, complete: false, isHighest: false },
    ]);

    const removed = await agent.delete(`/api/decisions/${id}/criteria/${risk}`).expect(200);
    expect(removed.body.decision.options).toMatchObject([
      { total: 20, percentage: 80, isHighest: false },
      { total: 25, percentage: 100, isHighest: true },
    ]);

    const reweighted = await agent
      .patch(`/api/decisions/${id}/criteria/${cost}`)
      .send({ weight: 1 })
      .expect(200);
    expect(reweighted.body.decision.options[1].total).toBe(5);
  });

  it('rejects a rating outside 1 to 5', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);
    const option = await addOption(agent, id, 'A');
    const criterion = await addCriterion(agent, id, 'Cost', 5);

    await agent
      .put(`/api/decisions/${id}/options/${option}/ratings/${criterion}`)
      .send({ value: 6 })
      .expect(400);
  });
});
