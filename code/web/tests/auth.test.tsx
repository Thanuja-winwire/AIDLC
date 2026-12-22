import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { theme } from '../src/theme';

const user = { id: 'u1', name: 'Lee Learner', email: 'lee@example.com', role: 'LEARNER', active: true };
const signedOut = [401, { error: { code: 'UNAUTHENTICATED', message: 'Please sign in.' } }] as const;

/** Answers by "METHOD /path". Any other request gets an empty list response. */
function stubApi(routes: Record<string, readonly [number, unknown]>) {
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) => {
    const [status, body] = routes[`${init?.method} ${path}`] ?? [200, { courses: [] }];
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderApp(path: string) {
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('sign-in and registration', () => {
  it('sends a signed-out visitor to sign-in', async () => {
    stubApi({ 'GET /api/auth/me': signedOut });
    renderApp('/catalog');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('signs in and shows the signed-in user', async () => {
    const fetchMock = stubApi({
      'GET /api/auth/me': signedOut,
      'POST /api/auth/login': [200, { user }],
    });
    renderApp('/login');

    await userEvent.type(await screen.findByTestId('login-email'), user.email);
    await userEvent.type(screen.getByTestId('login-password'), 'secret-password');
    await userEvent.click(screen.getByTestId('login-submit'));

    expect(await screen.findByTestId('current-user')).toHaveTextContent(user.name);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        body: JSON.stringify({ email: user.email, password: 'secret-password' }),
      }),
    );
  });

  it('shows one message when sign-in is refused', async () => {
    stubApi({
      'GET /api/auth/me': signedOut,
      'POST /api/auth/login': [
        401,
        { error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' } },
      ],
    });
    renderApp('/login');

    await userEvent.click(await screen.findByTestId('login-submit'));

    expect(await screen.findByTestId('login-error')).toHaveTextContent(
      'Incorrect email or password.',
    );
  });

  it('shows field errors on registration', async () => {
    stubApi({
      'GET /api/auth/me': signedOut,
      'POST /api/auth/register': [
        400,
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please check the highlighted fields.',
            fields: { password: 'Use at least 8 characters' },
          },
        },
      ],
    });
    renderApp('/register');

    await userEvent.click(await screen.findByTestId('register-submit'));

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument();
  });

  it('signs out and returns to sign-in', async () => {
    stubApi({
      'GET /api/auth/me': [200, { user }],
      'POST /api/auth/logout': [204, null],
    });
    renderApp('/somewhere');

    await userEvent.click(await screen.findByTestId('account-menu'));
    await userEvent.click(screen.getByTestId('sign-out'));

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
