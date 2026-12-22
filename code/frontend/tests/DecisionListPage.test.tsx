import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { DecisionListPage } from '../src/pages/DecisionListPage';
import { mockApi } from './fixtures';

const renderPage = () =>
  render(
    <MemoryRouter>
      <DecisionListPage />
    </MemoryRouter>,
  );

const summary = (id: string, title: string, status: string, reviewState: string) => ({
  id,
  title,
  status,
  reviewState,
  reviewDate: status === 'open' ? null : '2030-01-01',
  updatedAt: '2030-01-01T00:00:00.000Z',
});

describe('decision list', () => {
  it('shows statuses and tells overdue apart from due today', async () => {
    mockApi({
      'GET /api/decisions': {
        body: {
          decisions: [
            summary('1', 'Change job', 'decided', 'overdue'),
            summary('2', 'Buy a car', 'decided', 'due'),
            summary('3', 'Move city', 'open', 'none'),
          ],
        },
      },
    });
    renderPage();
    expect(await screen.findByText('Review overdue')).toBeInTheDocument();
    expect(screen.getByText('Review due today')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText('2 decisions are ready for review.')).toBeInTheDocument();
  });

  it('explains how to start when there are none', async () => {
    mockApi({ 'GET /api/decisions': { body: { decisions: [] } } });
    renderPage();
    expect(await screen.findByText('No decisions yet')).toBeInTheDocument();
  });

  it('offers a retry when loading fails', async () => {
    const failing = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Something broke' } } };
    mockApi({ 'GET /api/decisions': failing });
    renderPage();
    expect(await screen.findByText('Something broke')).toBeInTheDocument();

    mockApi({ 'GET /api/decisions': { body: { decisions: [] } } });
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No decisions yet')).toBeInTheDocument();
  });
});
