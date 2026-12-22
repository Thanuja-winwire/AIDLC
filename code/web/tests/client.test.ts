import { describe, expect, it, vi } from 'vitest';
import { ApiError, request, setUnauthenticatedHandler } from '../src/api/client';

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe('request', () => {
  it('sends JSON with the session cookie and returns the response body', async () => {
    const fetchMock = stubFetch(json(200, { ok: true }));

    await expect(request('POST', '/api/auth/login', { email: 'a@b.co' })).resolves.toEqual({
      ok: true,
    });
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email":"a@b.co"}',
    });
  });

  it('returns nothing for 204', async () => {
    stubFetch(new Response(null, { status: 204 }));

    await expect(request('POST', '/api/auth/logout')).resolves.toBeUndefined();
  });

  it('turns an API error into ApiError with its code and fields', async () => {
    stubFetch(
      json(400, {
        error: { code: 'VALIDATION_ERROR', message: 'Check the fields.', fields: { name: 'Required' } },
      }),
    );

    await expect(request('POST', '/api/auth/register', {})).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Check the fields.',
      fields: { name: 'Required' },
    });
  });

  it('reports a lost session, but not a wrong password', async () => {
    const handler = vi.fn();
    setUnauthenticatedHandler(handler);

    stubFetch(json(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect.' } }));
    await expect(request('POST', '/api/auth/login', {})).rejects.toBeInstanceOf(ApiError);
    expect(handler).not.toHaveBeenCalled();

    stubFetch(json(401, { error: { code: 'UNAUTHENTICATED', message: 'Sign in.' } }));
    await expect(request('GET', '/api/catalog')).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('gives a readable error when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed')));

    await expect(request('GET', '/api/health')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('gives a generic error for a response that is not JSON', async () => {
    stubFetch(new Response('Bad gateway', { status: 502 }));

    await expect(request('GET', '/api/health')).rejects.toMatchObject({
      status: 502,
      code: 'INTERNAL_ERROR',
    });
  });
});
