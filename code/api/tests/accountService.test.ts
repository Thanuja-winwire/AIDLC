import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

const details = { name: 'Lee', email: 'lee@example.com', password: 'password123' };

describe('account service', () => {
  it('registers an active learner and signs them in', async () => {
    const { services } = createTestWorld();
    const { user, token } = await services.accounts.register(details);
    expect(user).toMatchObject({ role: 'LEARNER', active: true });
    expect(await services.accounts.authenticate(token)).toEqual(user);
  });

  it('refuses a duplicate email', async () => {
    const { services } = createTestWorld();
    await services.accounts.register(details);
    await expect(services.accounts.register(details)).rejects.toMatchObject({
      code: 'EMAIL_TAKEN',
    });
  });

  it('stores only a hash of the session token', async () => {
    const { services, store } = createTestWorld();
    const { token } = await services.accounts.register(details);
    expect(store.sessions[0].tokenHash).not.toBe(token);
  });

  it('gives the same error for an unknown email, wrong password or deactivated account', async () => {
    const { services, store } = createTestWorld();
    await services.accounts.register(details);
    const failure = { code: 'INVALID_CREDENTIALS' };

    await expect(
      services.accounts.login({ email: 'nobody@example.com', password: 'password123' }),
    ).rejects.toMatchObject(failure);
    await expect(
      services.accounts.login({ email: details.email, password: 'wrong-password' }),
    ).rejects.toMatchObject(failure);
    store.users[0].active = false;
    await expect(services.accounts.login(details)).rejects.toMatchObject(failure);
  });

  it('expires a session 8 hours after sign-in', async () => {
    let time = new Date('2027-01-01T09:00:00Z');
    const { services } = createTestWorld(() => time);
    const { token } = await services.accounts.register(details);

    time = new Date('2027-01-01T16:59:00Z');
    expect(await services.accounts.authenticate(token)).not.toBeNull();
    time = new Date('2027-01-01T17:00:00Z');
    expect(await services.accounts.authenticate(token)).toBeNull();
  });
});
