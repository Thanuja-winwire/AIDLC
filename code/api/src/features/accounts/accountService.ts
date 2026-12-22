import { createHash, randomBytes } from 'node:crypto';
import { SESSION_LIFETIME_MS } from '../../config';
import { errors } from '../../errors';
import type { User } from '../../types';
import type { UserRepository } from '../users/userRepository';
import { toUser } from '../users/userService';
import type { PasswordHasher } from './passwordHasher';
import type { SessionRepository } from './sessionRepository';

interface Dependencies {
  users: UserRepository;
  sessions: SessionRepository;
  passwordHasher: PasswordHasher;
  now: () => Date;
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function createAccountService({ users, sessions, passwordHasher, now }: Dependencies) {
  // Checked when the email is unknown, so that case takes as long as a wrong password.
  let dummyHash: Promise<string> | undefined;

  async function startSession(userId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await sessions.create({
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(now().getTime() + SESSION_LIFETIME_MS),
    });
    return token;
  }

  return {
    async register(input: { name: string; email: string; password: string }) {
      if (await users.findByEmail(input.email)) throw errors.emailTaken();
      const record = await users.create({
        name: input.name,
        email: input.email,
        passwordHash: await passwordHasher.hash(input.password),
        role: 'LEARNER',
      });
      return { user: toUser(record), token: await startSession(record.id) };
    },

    async login(input: { email: string; password: string }) {
      const record = await users.findByEmail(input.email);
      dummyHash ??= passwordHasher.hash(randomBytes(16).toString('hex'));
      const matches = await passwordHasher.verify(
        input.password,
        record?.passwordHash ?? (await dummyHash),
      );
      if (!record || !matches || !record.active) throw errors.invalidCredentials();
      return { user: toUser(record), token: await startSession(record.id) };
    },

    async logout(token: string | undefined): Promise<void> {
      if (token) await sessions.deleteByTokenHash(hashToken(token));
    },

    async authenticate(token: string | undefined): Promise<User | null> {
      if (!token) return null;
      const session = await sessions.findByTokenHash(hashToken(token));
      if (!session || session.expiresAt <= now() || !session.user.active) return null;
      return toUser(session.user);
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;
