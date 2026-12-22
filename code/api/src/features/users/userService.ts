import { errors } from '../../errors';
import type { Actor, Role, User } from '../../types';
import type { PasswordHasher } from '../accounts/passwordHasher';
import type { UserRecord, UserRepository } from './userRepository';

/** Drops the password hash and any other stored-only fields. */
export function toUser(record: UserRecord): User {
  const { id, name, email, role, active } = record;
  return { id, name, email, role, active };
}

interface Dependencies {
  users: UserRepository;
  passwordHasher: PasswordHasher;
}

interface NewAccount {
  name: string;
  email: string;
  password: string;
}

export function createUserService({ users, passwordHasher }: Dependencies) {
  async function create(input: NewAccount, role: Role): Promise<User> {
    if (await users.findByEmail(input.email)) throw errors.emailTaken();
    const record = await users.create({
      name: input.name,
      email: input.email,
      passwordHash: await passwordHasher.hash(input.password),
      role,
    });
    return toUser(record);
  }

  async function findExisting(userId: string): Promise<UserRecord> {
    const record = await users.findById(userId);
    if (!record) throw errors.notFound('User');
    return record;
  }

  return {
    async list(): Promise<User[]> {
      return (await users.list()).map(toUser);
    },

    createStaff(input: NewAccount & { role: 'INSTRUCTOR' | 'ADMIN' }): Promise<User> {
      return create(input, input.role);
    },

    /** Used by the setup script. Does nothing if any administrator exists. */
    async createFirstAdmin(input: NewAccount): Promise<User | null> {
      if (await users.adminExists()) return null;
      return create(input, 'ADMIN');
    },

    async update(userId: string, changes: { name?: string; email?: string }): Promise<User> {
      await findExisting(userId);
      return toUser(await users.update(userId, changes));
    },

    async deactivate(actor: Actor, userId: string): Promise<User> {
      await findExisting(userId);
      if (actor.id === userId) throw errors.cannotDeactivateSelf();
      const record = await users.deactivate(actor.id, userId);
      // The acting administrator was deactivated meanwhile, so their session has ended.
      if (!record) throw errors.unauthenticated();
      return toUser(record);
    },
  };
}

export type UserService = ReturnType<typeof createUserService>;
