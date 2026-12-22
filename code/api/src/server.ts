import 'dotenv/config';
import { createApp, createRepositories } from './app';
import { loadConfig } from './config';
import { createDb } from './db';

async function main(): Promise<void> {
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  // Fail at start-up, not on the first request, if the database cannot be reached.
  await db.$connect();

  const app = createApp({ config, repositories: createRepositories(db) });
  const server = app.listen(config.port, (error?: Error) => {
    if (error) throw error;
    console.log(`Meridian API listening on http://localhost:${config.port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => {
      server.close(() => {
        void db.$disconnect();
      });
    });
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
