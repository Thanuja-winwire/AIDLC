import { describe, expect, it } from 'vitest';
import { createLookupLimiter } from '../src/middleware/lookupLimiter';

function setup() {
  let time = Date.parse('2027-03-01T10:00:00Z');
  const limiter = createLookupLimiter(() => new Date(time));
  const advance = (seconds: number) => {
    time += seconds * 1000;
  };
  const useAll = (address: string) => {
    for (let index = 0; index < 10; index += 1) {
      expect(limiter.take(address)).toEqual({ allowed: true });
    }
  };
  return { limiter, advance, useAll };
}

describe('lookup limiter', () => {
  it('refuses the eleventh lookup and says how long to wait', () => {
    const { limiter, advance, useAll } = setup();
    useAll('a');
    advance(20);

    expect(limiter.take('a')).toEqual({ allowed: false, retryAfterSeconds: 40 });
  });

  it('counts each address on its own', () => {
    const { limiter, useAll } = setup();
    useAll('a');

    expect(limiter.take('b')).toEqual({ allowed: true });
  });

  it('allows lookups again after the period, without counting refused ones', () => {
    const { limiter, advance, useAll } = setup();
    useAll('a');
    advance(59);
    expect(limiter.take('a')).toEqual({ allowed: false, retryAfterSeconds: 1 });

    advance(1);
    useAll('a');
  });

  it('frees one place at a time as earlier lookups age out', () => {
    const { limiter, advance } = setup();
    limiter.take('a');
    advance(30);
    for (let index = 0; index < 9; index += 1) limiter.take('a');

    advance(30);

    expect(limiter.take('a')).toEqual({ allowed: true });
    expect(limiter.take('a')).toEqual({ allowed: false, retryAfterSeconds: 30 });
  });

  it('forgets addresses with no recent lookups', () => {
    const { limiter, advance } = setup();
    limiter.take('a');
    limiter.take('b');
    advance(61);

    limiter.take('c');

    expect(limiter.size()).toBe(1);
  });
});
