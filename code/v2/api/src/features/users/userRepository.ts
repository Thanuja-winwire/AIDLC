import { Db, isUniqueViolation } from '../../db';
import { errors } from '../../errors';
import type { Role } from '../../types';

/** A stored user. Includes the password hash, so it must never be returned by the API. */
export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  active: boolean;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export interface UserRepository {
  findById(id: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  list(): Promise<UserRecord[]>;
  adminExists(): Promise<boolean>;
  /** Throws EMAIL_TAKEN for a duplicate email. */
  create(user: NewUser): Promise<UserRecord>;
  /** Throws EMAIL_TAKEN for a duplicate email. */
  update(id: string, changes: { name?: string; email?: string }): Promise<UserRecord>;
  /**
   * Marks the user inactive and ends their sessions.
   * Returns null, changing nothing, if the acting administrator is no longer active.
   */
  deactivate(actorId: string, userId: string): Promise<UserRecord | null>;
}

async function rejectDuplicateEmail<T>(write: Promise<T>): Promise<T> {
  try {
    return await write;
  } catch (error) {
    if (isUniqueViolation(error)) throw errors.emailTaken();
    throw error;
  }
}

export function createUserRepository(db: Db): UserRepository {
  return {
    findById: (id) => db.user.findUnique({ where: { id } }),

    findByEmail: (email) => db.user.findUnique({ where: { email } }),

    list: () => db.user.findMany({ orderBy: [{ name: 'asc' }, { email: 'asc' }] }),

    async adminExists() {
      return (await db.user.count({ where: { role: 'ADMIN' } })) > 0;
    },

    create: (user) => rejectDuplicateEmail(db.user.create({ data: user })),

    update: (id, changes) =>
      rejectDuplicateEmail(db.user.update({ where: { id }, data: changes })),

    deactivate(actorId, userId) {
      return db.$transaction(async (tx) => {
        // Locking both rows in id order stops two administrators deactivating each other at once.
        await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" IN (${actorId}, ${userId}) ORDER BY "id" FOR UPDATE`;
        const actor = await tx.user.findUnique({ where: { id: actorId } });
        if (!actor?.active) return null;

        const user = await tx.user.update({ where: { id: userId }, data: { active: false } });
        await tx.session.deleteMany({ where: { userId } });
        return user;
      });
    },
  };
}
