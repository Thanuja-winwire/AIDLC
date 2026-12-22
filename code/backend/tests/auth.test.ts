import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/db';
import { app, PASSWORD, resetDatabase, signUp } from './helpers';

beforeEach(resetDatabase);

describe('accounts and sessions', () => {
  it('registers, signs the user in and never returns or stores the plain password', async () => {
    const agent = request.agent(app);
    const response = await agent
      .post('/api/auth/register')
      .send({ email: ' Priya@Example.com ', password: PASSWORD })
      .expect(201);

    expect(response.body.user).toEqual({ id: expect.any(String), email: 'priya@example.com' });
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    await agent.get('/api/auth/me').expect(200);

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: 'priya@example.com' } });
    expect(stored.passwordHash).not.toContain(PASSWORD);
  });

  it('refuses an email that is already registered, ignoring case', async () => {
    await signUp('priya@example.com');
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'PRIYA@example.com', password: PASSWORD })
      .expect(409);
    expect(response.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await signUp();
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: 'priya@example.com', password: 'not-the-password' })
      .expect(401);
    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: PASSWORD })
      .expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('ends the session on sign out', async () => {
    const agent = await signUp();
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('rejects an expired session', async () => {
    const agent = await signUp();
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    await agent.get('/api/decisions').expect(401);
  });

  it('refuses a change sent from another origin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', 'http://evil.example')
      .send({ email: 'priya@example.com', password: PASSWORD })
      .expect(403);
    expect(response.body.error.code).toBe('FORBIDDEN_ORIGIN');
  });

  it('reports invalid input by field', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'nope', password: 'short' })
      .expect(400);
    expect(Object.keys(response.body.error.fields)).toEqual(['email', 'password']);
  });

  it('reports a malformed body as a validation error', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{not json')
      .expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
