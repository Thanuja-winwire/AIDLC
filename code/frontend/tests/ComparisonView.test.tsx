import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ComparisonView } from '../src/components/decision/ComparisonView';
import { decision, option } from './fixtures';

const { criteria } = decision();

describe('comparison view', () => {
  it('highlights every tied option and marks incomplete ones', () => {
    render(
      <ComparisonView
        criteria={criteria}
        options={[
          option(),
          option({ id: 'o2', name: 'Porto' }),
          option({ id: 'o3', name: 'Faro', ratings: {}, total: 0, percentage: null, complete: false, isHighest: false }),
        ]}
      />,
    );
    expect(screen.getAllByText('Highest score')).toHaveLength(2);
    expect(screen.getByText('Incomplete')).toBeInTheDocument();
    expect(screen.getByText('Not rated')).toBeInTheDocument();
  });

  it('explains what to add when there are no criteria', () => {
    render(<ComparisonView criteria={[]} options={[option()]} />);
    expect(screen.getByText(/This decision has no criteria/)).toBeInTheDocument();
  });
});
