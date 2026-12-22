import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config';

const base = { DATABASE_URL: 'postgresql://localhost/meridian' };
const production = { ...base, NODE_ENV: 'production', WEB_ORIGIN: 'https://learn.example.com' };

describe('verification settings', () => {
  it('has local defaults', () => {
    expect(loadConfig(base)).toMatchObject({
      verificationUrl: 'http://localhost:5173/verify',
      trustProxyHops: 0,
    });
  });

  it('reads the configured values', () => {
    const config = loadConfig({
      ...production,
      VERIFICATION_URL: 'https://learn.example.com/verify',
      TRUST_PROXY_HOPS: '2',
    });

    expect(config).toMatchObject({
      verificationUrl: 'https://learn.example.com/verify',
      trustProxyHops: 2,
    });
  });

  it('requires the verification address in production', () => {
    expect(() => loadConfig(production)).toThrow('VERIFICATION_URL');
  });

  it.each(['', 'learn.example.com/verify', 'ftp://learn.example.com/verify'])(
    'rejects the verification address "%s"',
    (value) => {
      expect(() => loadConfig({ ...base, VERIFICATION_URL: value })).toThrow('VERIFICATION_URL');
    },
  );

  it.each(['', '-1', '1.5', 'true'])('rejects the proxy count "%s"', (value) => {
    expect(() => loadConfig({ ...base, TRUST_PROXY_HOPS: value })).toThrow('TRUST_PROXY_HOPS');
  });
});
