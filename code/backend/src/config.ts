import 'dotenv/config';

export const SESSION_COOKIE = 'dt_session';

export const config = {
  port: Number(process.env.PORT) || 3001,
  appOrigin: process.env.APP_ORIGIN || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  isProduction: process.env.NODE_ENV === 'production',
  sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
};
