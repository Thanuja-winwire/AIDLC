import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { createFakeRepositories, fakeHasher } from './fakes';

const ORIGIN = 'http://localhost:5173';
const NUMBER = 'MLP-2027-ABCD2345';

async function setup(trustProxyHops = 0) {
  let time = Date.parse('2027-03-01T10:00:00Z');
  const { repositories, store } = createFakeRepositories();
  store.certificates.push({
    id: 'certificate-1',
    learnerId: 'learner-1',
    courseId: 'course-1',
    number: NUMBER,
    learnerName: 'Lee Learner',
    courseTitle: 'Safety Basics',
    completedAt: new Date('2027-02-01T09:00:00Z'),
  });
  const app = createApp({
    config: { webOrigin: ORIGIN, isProduction: false, trustProxyHops },
    repositories,
    passwordHasher: fakeHasher,
    now: () => new Date(time),
  });
  const lookup = (number: string = NUMBER) =>
    request(app).get(`/api/verify/${encodeURIComponent(number)}`);
  const advance = (seconds: number) => {
    time += seconds * 1000;
  };
  const useAll = async () => {
    for (let index = 0; index < 10; index += 1) await lookup().expect(200);
  };
  return { app, repositories, lookup, advance, useAll };
}

describe('GET /api/verify/:certificateNumber', () => {
  it('returns the four fields without signing in, and is not cached', async () => {
    const { lookup } = await setup();

    const response = await lookup(`  ${NUMBER.toLowerCase()} `).expect(200);

    expect(response.body).toStrictEqual({
      certificate: {
        number: NUMBER,
        learnerName: 'Lee Learner',
        courseTitle: 'Safety Basics',
        completedAt: '2027-02-01T09:00:00.000Z',
      },
    });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('never reads a session, even when a cookie is sent', async () => {
    const { repositories, lookup } = await setup();
    const findSession = vi.spyOn(repositories.sessions, 'findByTokenHash');

    await lookup().set('Cookie', 'mlp_session=anything').expect(200);

    expect(findSession).not.toHaveBeenCalled();
  });

  it('answers unknown, badly formed and badly encoded numbers alike', async () => {
    const { app, lookup } = await setup();
    const responses = [
      await lookup('MLP-2027-ZZZZ2345'),
      await lookup('MLP-2027'),
      await request(app).get('/api/verify/%E0%A4%A'),
    ];

    for (const response of responses) {
      expect(response.status).toBe(404);
      expect(response.body.error).toEqual({
        code: 'NOT_FOUND',
        message: 'Certificate not found.',
      });
      expect(response.headers['cache-control']).toBe('no-store');
    }
  });

  it('does not look up a badly formed number', async () => {
    const { repositories, lookup } = await setup();
    const find = vi.spyOn(repositories.certificates, 'findByNumber');

    await lookup('not-a-number').expect(404);

    expect(find).not.toHaveBeenCalled();
  });

  it('reports a fault as an error, not as a missing certificate', async () => {
    const { repositories, lookup } = await setup();
    vi.spyOn(repositories.certificates, 'findByNumber').mockRejectedValue(new Error('down'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await lookup().expect(500);

    expect(response.body.error.code).toBe('INTERNAL_ERROR');
    expect(response.headers['cache-control']).toBe('no-store');
    log.mockRestore();
  });

  it('limits repeated lookups and allows them again after the period', async () => {
    const { lookup, advance, useAll } = await setup();
    await useAll();

    const refused = await lookup().expect(429);

    expect(refused.body).toEqual({
      error: { code: 'RATE_LIMITED', message: 'Too many lookups. Please try again later.' },
    });
    expect(refused.headers['retry-after']).toBe('60');
    expect(refused.headers['cache-control']).toBe('no-store');

    advance(60);
    await lookup().expect(200);
  });

  it('counts not-found lookups towards the limit', async () => {
    const { lookup } = await setup();
    for (let index = 0; index < 10; index += 1) await lookup('nonsense').expect(404);

    await lookup().expect(429);
  });

  it('leaves other features working while over the limit', async () => {
    const { app, lookup, useAll } = await setup();
    await useAll();
    await lookup().expect(429);

    await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: 'Lee', email: 'lee@example.com', password: 'password123' })
      .expect(201);
  });

  it('ignores a forwarded address when no proxy is trusted', async () => {
    const { lookup, useAll } = await setup();
    await useAll();

    await lookup().set('X-Forwarded-For', '203.0.113.9').expect(429);
  });

  it('counts the forwarded address behind a trusted proxy', async () => {
    const { lookup } = await setup(1);
    for (let index = 0; index < 10; index += 1) {
      await lookup().set('X-Forwarded-For', '203.0.113.1').expect(200);
    }

    await lookup().set('X-Forwarded-For', '203.0.113.1').expect(429);
    await lookup().set('X-Forwarded-For', '203.0.113.2').expect(200);
  });
});
