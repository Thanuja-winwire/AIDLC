export const SESSION_COOKIE = 'mlp_session';
export const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;
export const DEFAULT_VERIFICATION_URL = 'http://localhost:5173/verify';

export interface Config {
  databaseUrl: string;
  port: number;
  webOrigin: string;
  isProduction: boolean;
  /** The web app's verification page, printed on certificate PDFs. */
  verificationUrl: string;
  /** Number of reverse proxies in front of the API whose client address is trusted. */
  trustProxyHops: number;
}

function isWebAddress(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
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

  if (isProduction && !env.VERIFICATION_URL) {
    throw new Error('VERIFICATION_URL must be set in production.');
  }
  const verificationUrl = env.VERIFICATION_URL ?? DEFAULT_VERIFICATION_URL;
  if (!isWebAddress(verificationUrl)) {
    throw new Error(`VERIFICATION_URL must be an http or https address, got "${verificationUrl}".`);
  }

  const hops = env.TRUST_PROXY_HOPS ?? '0';
  if (!/^\d+$/.test(hops)) {
    throw new Error(`TRUST_PROXY_HOPS must be a whole number of 0 or more, got "${hops}".`);
  }

  return {
    databaseUrl,
    port,
    webOrigin: env.WEB_ORIGIN ?? 'http://localhost:5173',
    isProduction,
    verificationUrl,
    trustProxyHops: Number(hops),
  };
}
