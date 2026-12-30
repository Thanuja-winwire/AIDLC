import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { tokenStore } from '../api/client';
import type { Role, User } from '../api/types';
import { App } from '../App';

function user(role: Role): User {
  return {
    id: 1,
    full_name: 'Sam Example',
    email: 'sam@skilltrack.example',
    role,
    is_active: true,
    department_id: null,
    department_name: null,
    manager_id: null,
    manager_name: null,
    job_role_id: null,
    job_role_name: null,
  };
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/** Answers sign-in calls with the given response; every other call returns an empty list. */
function stubApi(auth: () => Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => (url.startsWith('/api/auth/') ? auth() : json([]))),
  );
}

function renderApp(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

async function signIn() {
  await userEvent.type(screen.getByLabelText('Email'), 'sam@skilltrack.example');
  await userEvent.type(screen.getByLabelText('Password'), 'SkillTrack123!');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('sign-in and role access', () => {
  it('sends a signed-out visitor to the sign-in page', () => {
    renderApp('/admin/employees');
    expect(screen.getByRole('heading', { name: 'Sign in to SkillTrack' })).toBeInTheDocument();
  });

  it('shows the API message when sign-in fails', async () => {
    stubApi(() => json({ detail: 'Wrong email or password.', code: 'invalid_credentials' }, 401));
    renderApp('/login');

    await signIn();

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.');
    expect(tokenStore.get()).toBeNull();
  });

  it.each([
    ['admin', 'Employees', 'Team'],
    ['admin', 'Job roles', 'Team'],
    ['manager', 'Team', 'Departments'],
    ['manager', 'Team', 'Job roles'],
  ] as const)('shows the %s the %s link and hides %s', async (role, visible, hidden) => {
    stubApi(() => json({ access_token: 'abc', token_type: 'bearer', user: user(role) }));
    renderApp('/login');

    await signIn();

    expect(await screen.findByRole('link', { name: visible })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: hidden })).not.toBeInTheDocument();
    expect(tokenStore.get()).toBe('abc');
  });

  it('returns to sign-in when the stored session has expired', async () => {
    tokenStore.set('old');
    stubApi(() => json({ detail: 'Please sign in to continue.', code: 'not_authenticated' }, 401));

    renderApp('/');

    expect(await screen.findByText('Your session has ended. Please sign in again.')).toBeInTheDocument();
  });
});
