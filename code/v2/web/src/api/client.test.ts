import { beforeEach, describe, expect, it, vi } from 'vitest';
import { request, setSessionExpiredHandler, tokenStore } from './client';

const fetchMock = vi.fn();
const expired = vi.fn();

function reply(status: number, body?: unknown) {
  fetchMock.mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status }));
}

beforeEach(() => {
  fetchMock.mockReset();
  expired.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  setSessionExpiredHandler(expired);
});

describe('request', () => {
  it('sends the token and JSON body to the API path', async () => {
    tokenStore.set('abc');
    reply(200, { ok: true });

    await expect(request('POST', '/me/skills', { skill_id: 1 })).resolves.toEqual({ ok: true });

    expect(fetchMock).toHaveBeenCalledWith('/api/me/skills', {
      method: 'POST',
      headers: { Authorization: 'Bearer abc', 'Content-Type': 'application/json' },
      body: '{"skill_id":1}',
    });
  });

  it('accepts an empty 204 response', async () => {
    reply(204);
    await expect(request('DELETE', '/me/skills/1')).resolves.toBeUndefined();
  });

  it('raises the API error message and code', async () => {
    reply(409, { detail: 'That name is already in use.', code: 'duplicate_name' });

    await expect(request('POST', '/admin/skills', { name: 'SQL' })).rejects.toMatchObject({
      status: 409,
      code: 'duplicate_name',
      message: 'That name is already in use.',
    });
  });

  it('ends the session when the current token is rejected', async () => {
    tokenStore.set('old');
    reply(401, { detail: 'Please sign in to continue.', code: 'not_authenticated' });

    await expect(request('GET', '/auth/me')).rejects.toMatchObject({ status: 401 });

    expect(tokenStore.get()).toBeNull();
    expect(expired).toHaveBeenCalledOnce();
  });

  it('does not treat a failed sign-in as an expired session', async () => {
    reply(401, { detail: 'Wrong email or password.', code: 'invalid_credentials' });

    await expect(request('POST', '/auth/login', {})).rejects.toMatchObject({ status: 401 });

    expect(expired).not.toHaveBeenCalled();
  });

  it('reports an unreachable server', async () => {
    fetchMock.mockRejectedValue(new TypeError('failed'));
    await expect(request('GET', '/skills')).rejects.toMatchObject({ code: 'network_error' });
  });
});
