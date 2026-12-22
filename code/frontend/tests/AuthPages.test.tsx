import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { mockApi } from './fixtures';

const signedOut = { status: 401, body: { error: { code: 'UNAUTHENTICATED', message: 'Please sign in to continue' } } };

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );

describe('sign in and registration', () => {
  it('sends a signed-out visitor to the sign-in page', async () => {
    mockApi({ 'GET /api/auth/me': signedOut });
    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('shows the server message for wrong details', async () => {
    mockApi({
      'GET /api/auth/me': signedOut,
      'POST /api/auth/login': {
        status: 401,
        body: { error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } },
      },
    });
    renderAt('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email or password is incorrect')).toBeInTheDocument();
  });

  it('shows a field error when registering a short password', async () => {
    mockApi({
      'GET /api/auth/me': signedOut,
      'POST /api/auth/register': {
        status: 400,
        body: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Password must be at least 8 characters',
            fields: { password: 'Password must be at least 8 characters' },
          },
        },
      },
    });
    renderAt('/register');
    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findAllByText('Password must be at least 8 characters')).not.toHaveLength(0);
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
  });
});
