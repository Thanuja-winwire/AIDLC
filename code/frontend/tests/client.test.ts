import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request, setUnauthenticatedHandler } from '../src/api/client';
import { setRating } from '../src/api/decisions';

function stubFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => setUnauthenticatedHandler(null));

describe('API client', () => {
  it('sends a rating to the exact API path and unwraps the decision', async () => {
    const fetchMock = stubFetch(200, { decision: { id: 'd1' } });

    await expect(setRating('d1', 'o1', 'c1', 4)).resolves.toEqual({ id: 'd1' });
    expect(fetchMock).toHaveBeenCalledWith('/api/decisions/d1/options/o1/ratings/c1', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{"value":4}',
    });
  });

  it('returns nothing for an empty 204 response', async () => {
    stubFetch(204);

    await expect(request('DELETE', '/api/decisions/d1')).resolves.toBeUndefined();
  });

  it('keeps the message and field errors from the API', async () => {
    const error = { code: 'VALIDATION_ERROR', message: 'Title is required', fields: { title: 'Title is required' } };
    stubFetch(400, { error });

    await expect(request('POST', '/api/decisions', {})).rejects.toMatchObject(error);
  });

  it('reports an expired session', async () => {
    const handler = vi.fn();
    setUnauthenticatedHandler(handler);
    stubFetch(401, { error: { code: 'UNAUTHENTICATED', message: 'Please sign in to continue' } });

    await expect(request('GET', '/api/decisions')).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledOnce();
  });

  it('does not treat wrong sign-in details as an expired session', async () => {
    const handler = vi.fn();
    setUnauthenticatedHandler(handler);
    stubFetch(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } });

    await expect(request('POST', '/api/auth/login', {})).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('explains when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed')));

    await expect(request('GET', '/api/decisions')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
