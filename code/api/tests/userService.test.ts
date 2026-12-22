import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

const staff = { name: 'Ira', email: 'ira@example.com', password: 'password123' };

describe('user service', () => {
  it('creates staff accounts without exposing the password hash', async () => {
    const { services } = createTestWorld();
    const user = await services.users.createStaff({ ...staff, role: 'INSTRUCTOR' });
    expect(user.role).toBe('INSTRUCTOR');
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('stops administrators deactivating themselves', async () => {
    const { services, addUser } = createTestWorld();
    const admin = await addUser('ADMIN');
    await expect(services.users.deactivate(admin, admin.id)).rejects.toMatchObject({
      code: 'CANNOT_DEACTIVATE_SELF',
    });
  });

  it('deactivates a user, ends their sessions and keeps the record', async () => {
    const { services, store, addUser } = createTestWorld();
    const admin = await addUser('ADMIN');
    const { user, token } = await services.accounts.register(staff);

    await services.users.deactivate(admin, user.id);

    expect(await services.accounts.authenticate(token)).toBeNull();
    expect(store.sessions).toHaveLength(0);
    expect(store.users.find((item) => item.id === user.id)?.active).toBe(false);
  });

  it('reports an unknown user', async () => {
    const { services } = createTestWorld();
    await expect(services.users.update('missing', { name: 'X' })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('creates the first administrator only once', async () => {
    const { services } = createTestWorld();
    expect(await services.users.createFirstAdmin(staff)).toMatchObject({ role: 'ADMIN' });
    expect(
      await services.users.createFirstAdmin({ ...staff, email: 'other@example.com' }),
    ).toBeNull();
  });

  it('fails if the first administrator email belongs to another account', async () => {
    const { services } = createTestWorld();
    await services.accounts.register(staff);
    await expect(services.users.createFirstAdmin(staff)).rejects.toMatchObject({
      code: 'EMAIL_TAKEN',
    });
  });
});
