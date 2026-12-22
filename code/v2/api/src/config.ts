export const SESSION_COOKIE = 'mlp_session';
export const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;

export interface Config {
  databaseUrl: string;
  port: number;
  webOrigin: string;
  isProduction: boolean;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env for local development.');
  }

  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got "${env.PORT}".`);
  }

  const isProduction = env.NODE_ENV === 'production';
  if (isProduction && !env.WEB_ORIGIN) {
    throw new Error('WEB_ORIGIN must be set in production.');
  }

  return {
    databaseUrl,
    port,
    webOrigin: env.WEB_ORIGIN ?? 'http://localhost:5173',
    isProduction,
  };
}
