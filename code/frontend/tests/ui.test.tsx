import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/ui/Button';
import { Dialog } from '../src/components/ui/Dialog';
import { TextField } from '../src/components/ui/Field';
import { Tabs } from '../src/components/ui/Tabs';

describe('UI kit', () => {
  it('disables a button while it is loading', () => {
    render(<Button loading>Save</Button>);

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('links a field to its label and error', () => {
    render(<TextField label="Title" error="Title is required" />);

    const input = screen.getByLabelText('Title');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Title is required');
  });

  it('closes a dialog with the Escape key', async () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Delete decision?" onClose={onClose}>
        <button type="button">Cancel</button>
      </Dialog>,
    );

    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('moves between tabs with the arrow keys', async () => {
    function Example() {
      const [active, setActive] = useState<'options' | 'scoring'>('options');
      return (
        <Tabs
          label="Decision sections"
          tabs={[
            { id: 'options', label: 'Options' },
            { id: 'scoring', label: 'Scoring' },
          ]}
          active={active}
          onChange={setActive}
        >
          {active} content
        </Tabs>
      );
    }
    render(<Example />);

    await userEvent.click(screen.getByRole('tab', { name: 'Options' }));
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Scoring' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('scoring content');
  });
});
