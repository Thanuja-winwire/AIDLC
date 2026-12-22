import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

/** Builds a fresh test database from the real migrations before the tests run. */
export default function setup(): void {
  for (const file of ['test.db', 'test.db-journal']) {
    rmSync(path.join(root, 'prisma', file), { force: true });
  }
  execSync('npx prisma migrate deploy', {
    cwd: root,
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'inherit',
  });
}
