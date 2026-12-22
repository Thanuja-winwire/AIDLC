import { describe, expect, it } from 'vitest';
import { localToday } from '../src/services/reviewState';
import {
  criterionCreateSchema,
  criterionUpdateSchema,
  decisionCreateSchema,
  decisionUpdateSchema,
  finalSchema,
  registerSchema,
} from '../src/validation/schemas';

describe('registerSchema', () => {
  it('normalises the email and keeps the password exactly as typed', () => {
    const result = registerSchema.parse({ email: '  Priya@Example.COM ', password: '  secret pass  ' });
    expect(result).toEqual({ email: 'priya@example.com', password: '  secret pass  ' });
  });

  it('rejects short passwords and passwords over 72 bytes', () => {
    expect(registerSchema.safeParse({ email: 'a@b.co', password: 'short' }).success).toBe(false);
    // 37 two-byte characters are 74 bytes
    expect(registerSchema.safeParse({ email: 'a@b.co', password: 'é'.repeat(37) }).success).toBe(false);
  });
});

describe('decision schemas', () => {
  it('trims text and stores an empty description as null', () => {
    expect(decisionCreateSchema.parse({ title: '  Move house ', description: '   ' })).toEqual({
      title: 'Move house',
      description: null,
    });
  });

  it('rejects a blank title and an empty update', () => {
    expect(decisionCreateSchema.safeParse({ title: '   ' }).success).toBe(false);
    expect(decisionUpdateSchema.safeParse({}).success).toBe(false);
  });

  it('leaves an omitted description untouched in an update', () => {
    expect(decisionUpdateSchema.parse({ title: 'New' })).toEqual({ title: 'New' });
  });
});

describe('criterion schemas', () => {
  it.each([0, 6, 2.5, '3'])('rejects the weight %s', (weight) => {
    expect(criterionCreateSchema.safeParse({ name: 'Cost', weight }).success).toBe(false);
  });

  it('accepts a partial update', () => {
    expect(criterionUpdateSchema.parse({ weight: 4 })).toEqual({ weight: 4 });
  });
});

describe('finalSchema', () => {
  const base = { optionId: 'option-1' };

  it('accepts today as the review date', () => {
    expect(finalSchema.safeParse({ ...base, reviewDate: localToday() }).success).toBe(true);
  });

  it.each(['2000-01-01', '2999-02-30', '2999-13-01', 'tomorrow'])(
    'rejects the review date %s',
    (reviewDate) => {
      expect(finalSchema.safeParse({ ...base, reviewDate }).success).toBe(false);
    },
  );
});
