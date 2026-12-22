import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { theme } from '../src/theme';

const number = 'MLP-2026-ABCD2345';
const certificate = {
  number,
  learnerName: 'Lee Learner',
  courseTitle: 'Safety Basics',
  completedAt: '2026-03-05T10:00:00.000Z',
};

type Reply = readonly [number, unknown];
const found: Reply = [200, { certificate }];
const failure = (status: number, code: string, message: string): Reply => [
  status,
  { error: { code, message } },
];

/** A signed-out visitor. Lookups get the replies in order, and the last one repeats. */
function stubApi(...replies: Reply[]) {
  const lookups: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string) => {
      let reply = failure(401, 'UNAUTHENTICATED', 'Please sign in.');
      if (path.startsWith('/api/verify/')) {
        lookups.push(path);
        reply = replies[Math.min(lookups.length, replies.length) - 1];
      }
      return new Response(JSON.stringify(reply[1]), { status: reply[0] });
    }),
  );
  return lookups;
}

function renderApp(path: string) {
  render(
    <StrictMode>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[path]}>
          <AuthProvider>
            <App />
          </AuthProvider>
        </MemoryRouter>
      </ThemeProvider>
    </StrictMode>,
  );
}

async function submit(value: string) {
  const input = screen.getByTestId('verify-input');
  await userEvent.clear(input);
  if (value) await userEvent.type(input, value);
  await userEvent.click(screen.getByTestId('verify-submit'));
}

describe('certificate verification', () => {
  it('is reached from the sign-in page without an account', async () => {
    stubApi(found);
    renderApp('/login');

    await userEvent.click(await screen.findByTestId('verify-link'));

    expect(screen.getByRole('heading', { name: 'Verify a certificate' })).toBeInTheDocument();
  });

  it('shows the certificate for a typed ID', async () => {
    const lookups = stubApi(found);
    renderApp('/verify');

    await submit(`  ${number.toLowerCase()} `);

    const result = await screen.findByTestId('verify-result');
    expect(result).toHaveTextContent(certificate.learnerName);
    expect(result).toHaveTextContent(certificate.courseTitle);
    expect(result).toHaveTextContent(number);
    expect(result).toHaveTextContent('2026');
    expect(lookups).toEqual([`/api/verify/${number.toLowerCase()}`]);
  });

  it('opens a direct link with one lookup and can check another ID', async () => {
    const lookups = stubApi(found);
    renderApp(`/verify/${number}`);

    expect(await screen.findByTestId('verify-result')).toHaveTextContent(number);
    expect(lookups).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Check another ID' }));

    expect(screen.queryByTestId('verify-result')).not.toBeInTheDocument();
    expect(screen.getByTestId('verify-input')).toHaveValue('');
  });

  it('does not submit an empty ID', async () => {
    const lookups = stubApi(found);
    renderApp('/verify');

    await submit('');

    expect(screen.getByText('Enter a certificate ID')).toBeInTheDocument();
    expect(lookups).toHaveLength(0);
  });

  it('says when a certificate is not found', async () => {
    stubApi(failure(404, 'NOT_FOUND', 'Certificate not found.'));
    renderApp('/verify/nonsense');

    expect(await screen.findByTestId('verify-not-found')).toBeInTheDocument();
    expect(screen.queryByTestId('verify-result')).not.toBeInTheDocument();
  });

  it('asks a visitor over the limit to try again later', async () => {
    stubApi(failure(429, 'RATE_LIMITED', 'Too many lookups. Please try again later.'));
    renderApp(`/verify/${number}`);

    expect(await screen.findByTestId('verify-limited')).toHaveTextContent('try again later');
    expect(screen.queryByTestId('verify-result')).not.toBeInTheDocument();
  });

  it('offers a retry when the lookup fails, without reporting not found', async () => {
    const lookups = stubApi(failure(500, 'INTERNAL_ERROR', 'Something went wrong.'), found);
    renderApp(`/verify/${number}`);

    expect(await screen.findByTestId('error-state')).toBeInTheDocument();
    expect(screen.queryByTestId('verify-not-found')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByTestId('verify-result')).toBeInTheDocument();
    expect(lookups).toHaveLength(2);
  });

  it('looks the same ID up again when it is resubmitted', async () => {
    const lookups = stubApi(found);
    renderApp(`/verify/${number}`);
    await screen.findByTestId('verify-result');

    await userEvent.click(screen.getByTestId('verify-submit'));

    expect(await screen.findByTestId('verify-result')).toBeInTheDocument();
    expect(lookups).toHaveLength(2);
  });
});
