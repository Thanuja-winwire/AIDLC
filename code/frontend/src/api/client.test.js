import { describe, it, expect, vi, beforeEach } from 'vitest'

const store = {}
globalThis.localStorage = {
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => { store[k] = v },
  removeItem: (k) => { delete store[k] },
}
globalThis.window = { dispatchEvent: vi.fn() }
globalThis.Event = class { constructor(t) { this.type = t } }

const { request, ApiError, money, tokenStore } = await import('./client.js')

describe('api client', () => {
  beforeEach(() => { tokenStore.clear(); vi.restoreAllMocks() })

  it('sends the bearer token and parses JSON', async () => {
    tokenStore.set('abc')
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: 1 }) })
    globalThis.fetch = fetchMock
    expect(await request('GET', '/api/auth/me')).toEqual({ ok: 1 })
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('throws ApiError with the server envelope', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 409, json: async () => ({ detail: 'Taken', code: 'EMAIL_TAKEN' }) })
    await expect(request('POST', '/api/auth/register', {})).rejects.toMatchObject({ status: 409, code: 'EMAIL_TAKEN', message: 'Taken' })
    expect(new ApiError(1, 'X', 'y')).toBeInstanceOf(Error)
  })

  it('formats money in USD', () => {
    expect(money(1234.5)).toBe('$1,234.50')
  })
})
