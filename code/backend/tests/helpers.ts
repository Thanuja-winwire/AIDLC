import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/db';

export const app = createApp();

export const PASSWORD = 'correct-horse';
export const FUTURE_DATE = '2999-01-01';

/** Removing users cascades to everything they own. */
export async function resetDatabase(): Promise<void> {
  await prisma.user.deleteMany();
}

/** A client that keeps its session cookie between requests. */
export async function signUp(email = 'priya@example.com') {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({ email, password: PASSWORD }).expect(201);
  return agent;
}

export type Agent = Awaited<ReturnType<typeof signUp>>;

export async function createDecision(agent: Agent, title = 'Choose a laptop'): Promise<string> {
  const response = await agent.post('/api/decisions').send({ title }).expect(201);
  return response.body.decision.id;
}

export async function addOption(agent: Agent, decisionId: string, name: string): Promise<string> {
  const response = await agent
    .post(`/api/decisions/${decisionId}/options`)
    .send({ name })
    .expect(201);
  return response.body.decision.options.at(-1).id;
}

export async function addCriterion(
  agent: Agent,
  decisionId: string,
  name: string,
  weight: number,
): Promise<string> {
  const response = await agent
    .post(`/api/decisions/${decisionId}/criteria`)
    .send({ name, weight })
    .expect(201);
  return response.body.decision.criteria.at(-1).id;
}
