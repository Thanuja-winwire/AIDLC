import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createFakeRepositories, fakeHasher } from './fakes';

const ORIGIN = 'http://localhost:5173';

function setup() {
  const { repositories, store } = createFakeRepositories();
  const app = createApp({
    config: { webOrigin: ORIGIN, isProduction: false },
    repositories,
    passwordHasher: fakeHasher,
  });
  return { app, store };
}

async function registeredLearner() {
  const { app, store } = setup();
  const agent = request.agent(app);
  await agent
    .post('/api/auth/register')
    .set('Origin', ORIGIN)
    .send({ name: 'Lee', email: 'lee@example.com', password: 'password123' })
    .expect(201);
  return { agent, store };
}

describe('access control', () => {
  it('answers the health check without signing in', async () => {
    await request(setup().app).get('/api/health').expect(200, { status: 'ok' });
  });

  it('refuses a state-changing request from another origin before anything else', async () => {
    const response = await request(setup().app)
      .post('/api/admin/users')
      .set('Origin', 'http://evil.example')
      .send({});
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('requires a session', async () => {
    const response = await request(setup().app).get('/api/me/courses');
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('refuses the wrong role before looking at the input', async () => {
    const { agent } = await registeredLearner();
    const response = await agent
      .post('/api/admin/users')
      .set('Origin', ORIGIN)
      .set('Content-Type', 'application/json')
      .send('{not json');
    expect(response.status).toBe(403);
  });

  it('reports malformed JSON as a validation error', async () => {
    const response = await request(setup().app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .set('Content-Type', 'application/json')
      .send('{not json');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('keeps the session in an HTTP-only cookie and never returns the password hash', async () => {
    const response = await request(setup().app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: 'Lee', email: 'lee@example.com', password: 'password123', role: 'ADMIN' });
    expect(response.headers['set-cookie'][0]).toMatch(/^mlp_session=.*HttpOnly.*SameSite=Lax/);
    expect(response.body.user.role).toBe('LEARNER');
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('ends the session on sign-out', async () => {
    const { agent, store } = await registeredLearner();
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').set('Origin', ORIGIN).expect(204);
    await agent.get('/api/auth/me').expect(401);
    expect(store.sessions).toHaveLength(0);
  });

  it('returns the error shape for unknown paths', async () => {
    const response = await request(setup().app).get('/api/nothing');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
