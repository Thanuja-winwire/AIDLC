/** A loop rather than a regular expression, so the run time stays linear. */
function trimTrailingSlashes(url: string): string {
  let end = url.length;
  while (url[end - 1] === '/') end -= 1;
  return url.slice(0, end);
}

const BASE_URL = trimTrailingSlashes(import.meta.env.VITE_API_BASE_URL || '/api');
const TOKEN_KEY = 'skilltrack.token';
/** The characters a bearer token may contain (RFC 6750). */
const TOKEN_PATTERN = /^[A-Za-z0-9._~+/=-]+$/;

/** The token lives for the browser tab only. */
export const tokenStore = {
  get: (): string | null => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string): void => {
    if (!TOKEN_PATTERN.test(token)) throw new Error('The sign-in token is not valid.');
    sessionStorage.setItem(TOKEN_KEY, token);
  },
  clear: (): void => sessionStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

let onSessionExpired: () => void = () => {};

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = tokenStore.get();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'network_error', 'Cannot reach the server. Check your connection and try again.');
  }

  if (response.ok) {
    return (response.status === 204 ? undefined : await response.json()) as T;
  }

  // A 401 for the current token ends the session. A failed sign-in sends no token.
  if (response.status === 401 && token && tokenStore.get() === token) {
    tokenStore.clear();
    onSessionExpired();
  }

  const error: { detail?: string; code?: string } = await response.json().catch(() => ({}));
  throw new ApiError(
    response.status,
    error.code ?? 'error',
    error.detail ?? 'Something went wrong. Please try again.',
  );
}
