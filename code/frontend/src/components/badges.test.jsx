import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PriorityBadge, StatusBadge, WarrantyBadge } from './badges';

describe('badges', () => {
  it('renders a readable status label', () => {
    render(<StatusBadge status="IN_PROGRESS" />);
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('renders active warranty with days left', () => {
    render(<WarrantyBadge state="ACTIVE" daysRemaining={12} />);
    expect(screen.getByText('12 days left')).toBeInTheDocument();
  });

  it('renders expired warranty', () => {
    render(<WarrantyBadge state="EXPIRED" daysRemaining={0} />);
    expect(screen.getByText('Expired')).toBeInTheDocument();
  });

  it('renders priority label', () => {
    render(<PriorityBadge priority="URGENT" />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });
});
