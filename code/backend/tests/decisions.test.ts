import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app, createDecision, resetDatabase, signUp } from './helpers';

beforeEach(resetDatabase);

describe('decisions', () => {
  it('requires a session', async () => {
    await request(app).get('/api/decisions').expect(401);
  });

  it('creates, reads, edits and deletes a decision', async () => {
    const agent = await signUp();
    const id = await createDecision(agent);

    const read = await agent.get(`/api/decisions/${id}`).expect(200);
    expect(read.body.decision).toMatchObject({
      title: 'Choose a laptop',
      description: null,
      status: 'open',
      reviewDate: null,
      reviewState: 'none',
      options: [],
      criteria: [],
      final: null,
      review: null,
    });

    const edited = await agent
      .patch(`/api/decisions/${id}`)
      .send({ description: 'For work' })
      .expect(200);
    expect(edited.body.decision).toMatchObject({
      title: 'Choose a laptop',
      description: 'For work',
    });

    await agent.delete(`/api/decisions/${id}`).expect(204);
    await agent.get(`/api/decisions/${id}`).expect(404);
  });

  it('lists the most recently updated decision first', async () => {
    const agent = await signUp();
    const first = await createDecision(agent, 'First');
    await createDecision(agent, 'Second');
    await new Promise((resolve) => setTimeout(resolve, 10));
    await agent.post(`/api/decisions/${first}/options`).send({ name: 'A' }).expect(201);

    const response = await agent.get('/api/decisions').expect(200);
    expect(response.body.decisions.map((d: { title: string }) => d.title)).toEqual([
      'First',
      'Second',
    ]);
  });

  it("hides another user's decisions", async () => {
    const owner = await signUp('priya@example.com');
    const other = await signUp('sam@example.com');
    const id = await createDecision(owner);

    await other.get(`/api/decisions/${id}`).expect(404);
    await other.patch(`/api/decisions/${id}`).send({ title: 'Mine now' }).expect(404);
    await other.post(`/api/decisions/${id}/options`).send({ name: 'X' }).expect(404);
    await other.delete(`/api/decisions/${id}`).expect(404);

    const list = await other.get('/api/decisions').expect(200);
    expect(list.body.decisions).toEqual([]);
    await owner.get(`/api/decisions/${id}`).expect(200);
  });
});
