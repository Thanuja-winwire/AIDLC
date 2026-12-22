import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { DecisionPage } from '../src/pages/DecisionPage';
import { decision, mockApi, option } from './fixtures';

const renderPage = (query = '') =>
  render(
    <MemoryRouter initialEntries={[`/decisions/d1${query}`]}>
      <Routes>
        <Route path="/decisions/:id" element={<DecisionPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('decision page', () => {
  it('adds an option and shows the returned decision', async () => {
    const fetchMock = mockApi({
      'GET /api/decisions/d1': { body: { decision: decision({ options: [] }) } },
      'POST /api/decisions/d1/options': { body: { decision: decision({ options: [option({ name: 'Porto' })] }) } },
    });
    renderPage();
    await userEvent.type(await screen.findByLabelText('New option'), 'Porto');
    await userEvent.click(screen.getByRole('button', { name: 'Add option' }));

    expect(await screen.findByRole('button', { name: 'Remove option Porto' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/decisions/d1/options',
      expect.objectContaining({ body: JSON.stringify({ name: 'Porto' }) }),
    );
  });

  it('saves a rating as soon as it changes', async () => {
    const fetchMock = mockApi({
      'GET /api/decisions/d1': { body: { decision: decision() } },
      'PUT /api/decisions/d1/options/o1/ratings/c1': {
        body: { decision: decision({ options: [option({ ratings: { c1: 5 } })] }) },
      },
    });
    renderPage('?tab=scoring');
    await userEvent.selectOptions(await screen.findByLabelText('Rating for Lisbon on Cost'), '5');

    expect(await screen.findByText('✓ Saved')).toBeInTheDocument();
    expect(screen.getByLabelText('Rating for Lisbon on Cost')).toHaveValue('5');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('locks options once decided', async () => {
    mockApi({ 'GET /api/decisions/d1': { body: { decision: decision({ status: 'decided' }) } } });
    renderPage();
    expect(await screen.findByText(/Locked because a final decision is saved/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add option' })).not.toBeInTheDocument();
  });

  it('explains when the decision does not exist', async () => {
    mockApi({
      'GET /api/decisions/d1': { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Decision not found' } } },
    });
    renderPage();
    expect(await screen.findByText('Decision not found')).toBeInTheDocument();
  });
});
