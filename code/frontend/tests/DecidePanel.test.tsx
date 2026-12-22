import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DecidePanel } from '../src/components/decision/DecidePanel';
import type { Mutate } from '../src/hooks/useDecision';
import { decision, mockApi } from './fixtures';

const mutate: Mutate = async (change) => {
  await change();
};

const saved = (status: 'decided' | 'reviewed') => {
  const base = decision();
  return decision({
    status,
    final: {
      chosenOptionId: 'o1',
      rationale: 'Close to family',
      reviewDate: '2030-06-01',
      decidedAt: '2030-01-01T12:00:00.000Z',
      snapshot: { criteria: base.criteria, options: base.options },
    },
    review:
      status === 'reviewed'
        ? { outcome: 'Settled in well', successRating: 4, lessons: null, reviewedAt: '2030-06-02T12:00:00.000Z' }
        : null,
  });
};

afterEach(() => vi.restoreAllMocks());

describe('decide and review', () => {
  it('requires an option and a review date', async () => {
    const fetchMock = mockApi({});
    render(<DecidePanel decision={decision()} mutate={mutate} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save final decision' }));
    expect(screen.getByText('Choose an option')).toBeInTheDocument();
    expect(screen.getByText('Choose a review date')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reopens a decided decision after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fetchMock = mockApi({ 'POST /api/decisions/d1/reopen': { body: { decision: decision() } } });
    render(<DecidePanel decision={saved('decided')} mutate={mutate} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reopen decision' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends the outcome review', async () => {
    const fetchMock = mockApi({ 'POST /api/decisions/d1/review': { body: { decision: saved('reviewed') } } });
    render(<DecidePanel decision={saved('decided')} mutate={mutate} />);
    await userEvent.type(screen.getByLabelText('What happened?'), 'Settled in well');
    await userEvent.selectOptions(screen.getByLabelText('Success rating'), '4');
    await userEvent.click(screen.getByRole('button', { name: 'Save review' }));
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/decisions/d1/review',
      expect.objectContaining({
        body: JSON.stringify({ outcome: 'Settled in well', successRating: 4, lessons: '' }),
      }),
    );
  });

  it('shows the choice with its outcome and no reopen once reviewed', () => {
    render(<DecidePanel decision={saved('reviewed')} mutate={mutate} />);
    expect(screen.getByText('Close to family')).toBeInTheDocument();
    expect(screen.getByText('Settled in well')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reopen decision' })).not.toBeInTheDocument();
  });
});
