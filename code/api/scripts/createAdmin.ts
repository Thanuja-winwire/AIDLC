/**
 * Creates the first administrator.
 * Usage: set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD, then run `npm run admin:create`.
 */
import 'dotenv/config';
import { loadConfig } from '../src/config';
import { createDb } from '../src/db';
import { AppError } from '../src/errors';
import { bcryptHasher } from '../src/features/accounts/passwordHasher';
import { createUserRepository } from '../src/features/users/userRepository';
import { createUserService } from '../src/features/users/userService';
import { parseInput, registerSchema } from '../src/validation';

async function main(): Promise<void> {
  const input = parseInput(registerSchema, {
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  const db = createDb(loadConfig().databaseUrl);
  try {
    const users = createUserService({
      users: createUserRepository(db),
      passwordHasher: bcryptHasher,
    });
    const admin = await users.createFirstAdmin(input);
    console.log(
      admin
        ? `Administrator ${admin.email} created.`
        : 'An administrator already exists. Nothing was changed.',
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  if (error instanceof AppError) {
    console.error(error.message);
    if (error.fields) console.error(error.fields);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
