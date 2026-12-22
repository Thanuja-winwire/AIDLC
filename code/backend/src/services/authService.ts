import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { config } from '../config';
import { prisma } from '../db';
import { emailTaken, invalidCredentials } from '../errors';
import type { SessionResult, User } from '../types';

const HASH_ROUNDS = 10;

/** Compared against when the email is unknown, so both failures take similar time. */
const DUMMY_HASH = bcrypt.hashSync('no-such-account', HASH_ROUNDS);

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

async function startSession(user: User): Promise<SessionResult> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + config.sessionTtlMs);
  await prisma.session.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt } });
  return { user: { id: user.id, email: user.email }, token, expiresAt };
}

/** `email` must already be trimmed and lower case (the validation schema does this). */
export async function register(email: string, password: string): Promise<SessionResult> {
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  try {
    const user = await prisma.user.create({ data: { email, passwordHash } });
    return await startSession(user);
  } catch (error) {
    // The unique index is the only reliable check when two requests race.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw emailTaken();
    }
    throw error;
  }
}

export async function login(email: string, password: string): Promise<SessionResult> {
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw invalidCredentials();
  return startSession(user);
}

export async function logout(token: string): Promise<void> {
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function resolveSession(token: string): Promise<User | null> {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  return { id: session.user.id, email: session.user.email };
}
