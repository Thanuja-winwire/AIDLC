import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/db';
import { localToday } from '../src/services/reviewState';
import {
  addCriterion,
  addOption,
  createDecision,
  FUTURE_DATE,
  resetDatabase,
  signUp,
  type Agent,
} from './helpers';

beforeEach(resetDatabase);

async function decided(agent: Agent, reviewDate = FUTURE_DATE) {
  const id = await createDecision(agent);
  const optionId = await addOption(agent, id, 'Laptop A');
  const criterionId = await addCriterion(agent, id, 'Cost', 5);
  await agent
    .put(`/api/decisions/${id}/options/${optionId}/ratings/${criterionId}`)
    .send({ value: 4 })
    .expect(200);
  const response = await agent
    .post(`/api/decisions/${id}/final`)
    .send({ optionId, rationale: 'Best value', reviewDate })
    .expect(200);
  return { id, optionId, decision: response.body.decision };
}

describe('saving a final decision', () => {
  it('stores a snapshot and locks the comparison', async () => {
    const agent = await signUp();
    const { id, optionId, decision } = await decided(agent);

    expect(decision.status).toBe('decided');
    expect(decision.final).toMatchObject({
      chosenOptionId: optionId,
      rationale: 'Best value',
      reviewDate: FUTURE_DATE,
    });
    expect(decision.final.snapshot.options[0]).toMatchObject({ name: 'Laptop A', total: 20 });

    const refused = await agent
      .post(`/api/decisions/${id}/options`)
      .send({ name: 'Late option' })
      .expect(409);
    expect(refused.body.error.code).toBe('INVALID_STATUS');
    await agent
      .post(`/api/decisions/${id}/final`)
      .send({ optionId, reviewDate: FUTURE_DATE })
      .expect(409);
    await agent.patch(`/api/decisions/${id}`).send({ title: 'Renamed' }).expect(200);
  });

  it('refuses an option from outside the decision and leaves it open', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);

    const response = await agent
      .post(`/api/decisions/${id}/final`)
      .send({ optionId: 'missing', reviewDate: FUTURE_DATE })
      .expect(400);
    expect(response.body.error.fields.optionId).toBeDefined();
    const read = await agent.get(`/api/decisions/${id}`).expect(200);
    expect(read.body.decision.status).toBe('open');
  });

  it('discards the final record on reopen', async () => {
    const agent = await signUp();
    const { id } = await decided(agent);

    const response = await agent.post(`/api/decisions/${id}/reopen`).expect(200);
    expect(response.body.decision).toMatchObject({
      status: 'open',
      final: null,
      reviewDate: null,
    });
    expect(response.body.decision.options).toHaveLength(1);
  });
});

describe('reviews', () => {
  it('flags due and overdue decisions', async () => {
    const agent = await signUp();
    const { id, decision } = await decided(agent, localToday());
    expect(decision.reviewState).toBe('due');

    // The API refuses past dates, so age the record directly.
    await prisma.finalRecord.update({
      where: { decisionId: id },
      data: { reviewDate: '2000-01-01' },
    });
    const list = await agent.get('/api/decisions').expect(200);
    expect(list.body.decisions[0].reviewState).toBe('overdue');
  });

  it('records an outcome once, after which the decision cannot be reopened', async () => {
    const agent = await signUp();
    const { id } = await decided(agent);
    const review = { outcome: 'Works well', successRating: 4 };

    const response = await agent.post(`/api/decisions/${id}/review`).send(review).expect(200);
    expect(response.body.decision).toMatchObject({
      status: 'reviewed',
      reviewState: 'none',
      review: { outcome: 'Works well', successRating: 4, lessons: null },
    });

    await agent.post(`/api/decisions/${id}/review`).send(review).expect(409);
    await agent.post(`/api/decisions/${id}/reopen`).expect(409);
  });

  it('refuses a review while the decision is open', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);
    await agent
      .post(`/api/decisions/${id}/review`)
      .send({ outcome: 'Too early', successRating: 3 })
      .expect(409);
  });
});
