import { vi } from 'vitest';
import type { DecisionDetail, OptionView } from '../src/api/types';

export const option = (overrides: Partial<OptionView> = {}): OptionView => ({
  id: 'o1',
  name: 'Lisbon',
  points: [],
  ratings: { c1: 4 },
  total: 12,
  percentage: 80,
  complete: true,
  isHighest: true,
  ...overrides,
});

export const decision = (overrides: Partial<DecisionDetail> = {}): DecisionDetail => ({
  id: 'd1',
  title: 'Where to move',
  description: null,
  status: 'open',
  reviewDate: null,
  reviewState: 'none',
  updatedAt: '2030-01-01T00:00:00.000Z',
  criteria: [{ id: 'c1', name: 'Cost', weight: 3 }],
  options: [option()],
  final: null,
  review: null,
  ...overrides,
});

type Reply = { status?: number; body?: unknown };

/** Replaces fetch with replies keyed by "METHOD /path". */
export function mockApi(replies: Record<string, Reply>) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const reply = replies[key];
    if (!reply) throw new Error(`Unexpected request: ${key}`);
    return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status ?? 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
