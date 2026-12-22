import type { Db } from '../../db';
import type { UserRecord } from '../users/userRepository';

export interface SessionRecord {
  expiresAt: Date;
  user: UserRecord;
}

export interface SessionRepository {
  create(session: { tokenHash: string; userId: string; expiresAt: Date }): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<SessionRecord | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
}

export function createSessionRepository(db: Db): SessionRepository {
  return {
    async create(session) {
      await db.session.create({ data: session });
    },

    findByTokenHash(tokenHash) {
      return db.session.findUnique({
        where: { tokenHash },
        select: { expiresAt: true, user: true },
      });
    },

    async deleteByTokenHash(tokenHash) {
      // deleteMany does not fail when the session has already gone.
      await db.session.deleteMany({ where: { tokenHash } });
    },
  };
}
