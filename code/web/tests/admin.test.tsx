import { ThemeProvider } from '@mui/material/styles';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { theme } from '../src/theme';

const admin = { id: 'a1', name: 'Ada', email: 'ada@example.com', role: 'ADMIN', active: true };
const learner = { id: 'u1', name: 'Lee', email: 'lee@example.com', role: 'LEARNER', active: true };

/** Answers by "METHOD /path", with the administrator already signed in. */
function stubApi(routes: Record<string, readonly [number, unknown]>) {
  const all: Record<string, readonly [number, unknown]> = {
    'GET /api/auth/me': [200, { user: admin }],
    ...routes,
  };
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) => {
    const [status, body] = all[`${init?.method} ${path}`] ?? [
      404,
      { error: { code: 'NOT_FOUND', message: 'Item not found.' } },
    ];
    return new Response(JSON.stringify(body), { status });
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

describe('administrator screens', () => {
  it('does not let administrators deactivate themselves', async () => {
    stubApi({ 'GET /api/admin/users': [200, { users: [admin, learner] }] });
    renderApp('/admin/users');

    expect(await screen.findByRole('button', { name: 'Deactivate Ada' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Deactivate Lee' })).toBeEnabled();
  });

  it('deactivates a user after confirmation', async () => {
    const fetchMock = stubApi({
      'GET /api/admin/users': [200, { users: [admin, learner] }],
      'POST /api/admin/users/u1/deactivate': [200, { user: { ...learner, active: false } }],
    });
    renderApp('/admin/users');

    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate Lee' }));
    await userEvent.click(screen.getByTestId('confirm-action'));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/users/u1/deactivate',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('shows why a staff account was refused', async () => {
    stubApi({
      'GET /api/admin/users': [200, { users: [admin] }],
      'POST /api/admin/users': [
        409,
        { error: { code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' } },
      ],
    });
    renderApp('/admin/users');

    await userEvent.click(await screen.findByTestId('new-user'));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByRole('textbox', { name: /^Name/ }), 'Ina');
    await userEvent.type(dialog.getByRole('textbox', { name: /^Email/ }), 'ada@example.com');
    await userEvent.type(dialog.getByLabelText(/^Initial password/), 'long-enough');
    await userEvent.click(dialog.getByTestId('save-user'));

    expect(await dialog.findByText('An account with this email already exists.')).toBeVisible();
  });

  it('asks before removing a course', async () => {
    const fetchMock = stubApi({
      'GET /api/manage/courses': [
        200,
        {
          courses: [
            {
              id: 'c1',
              title: 'Safety basics',
              instructorName: 'Ina',
              published: true,
              lessonCount: 1,
              quizCount: 0,
            },
          ],
        },
      ],
      'DELETE /api/manage/courses/c1': [200, {}],
    });
    renderApp('/admin/courses');

    await userEvent.click(await screen.findByRole('button', { name: 'Remove Safety basics' }));
    expect(fetchMock).not.toHaveBeenCalledWith(
      '/api/manage/courses/c1',
      expect.objectContaining({ method: 'DELETE' }),
    );
    await userEvent.click(screen.getByTestId('confirm-action'));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/manage/courses/c1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
