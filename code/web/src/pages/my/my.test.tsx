import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { ProgressPage } from './ProgressPage';
import { SkillsPage } from './SkillsPage';
import { TrainingPage } from './TrainingPage';
import { ToastProvider } from '../../ui/States';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

type Handler = (method: string, url: string) => Response | undefined;

function stub(handler: Handler) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    return handler(init?.method ?? 'GET', url) ?? json([]);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function show(page: JSX.Element) {
  render(
    <MemoryRouter>
      <ToastProvider>{page}</ToastProvider>
    </MemoryRouter>,
  );
}

const program = {
  id: 5,
  title: 'Cloud Basics',
  description: 'Intro to cloud',
  is_active: true,
  skills: [{ id: 1, name: 'Python' }],
  has_assignments: false,
};

afterEach(() => vi.unstubAllGlobals());

describe('my skills', () => {
  it('lists skills and offers only skills not yet on the profile', async () => {
    stub((_m, url) => {
      if (url === '/api/me/skills') return json([{ skill_id: 1, skill_name: 'Python', level: 'advanced' }]);
      if (url === '/api/skills') return json([{ id: 1, name: 'Python' }, { id: 2, name: 'SQL' }]);
    });
    show(<SkillsPage />);

    // "Advanced" is also an option in the level lists, so look for the badge.
    expect(await screen.findByText('Advanced', { selector: 'span' })).toBeInTheDocument();
    const options = within(screen.getByLabelText('Skill')).getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['Choose a skill…', 'SQL']);
  });

  it('adds a skill and shows a confirmation', async () => {
    const fetchMock = stub((method, url) => {
      if (url === '/api/skills') return json([{ id: 2, name: 'SQL' }]);
      if (method === 'POST' && url === '/api/me/skills') return json({ skill_id: 2, skill_name: 'SQL', level: 'beginner' }, 201);
    });
    show(<SkillsPage />);

    await userEvent.selectOptions(await screen.findByLabelText('Skill'), '2');
    await userEvent.click(screen.getByRole('button', { name: 'Add skill' }));

    expect(await screen.findByText('Skill added to your profile')).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(post?.[1]?.body as string)).toEqual({ skill_id: 2, level: 'beginner' });
  });

  it('shows the API message when adding fails', async () => {
    stub((method, url) => {
      if (url === '/api/skills') return json([{ id: 2, name: 'SQL' }]);
      if (method === 'POST') return json({ detail: 'You already have this skill.', code: 'conflict' }, 409);
    });
    show(<SkillsPage />);

    await userEvent.selectOptions(await screen.findByLabelText('Skill'), '2');
    await userEvent.click(screen.getByRole('button', { name: 'Add skill' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You already have this skill.');
  });

  it('asks before removing a skill', async () => {
    const fetchMock = stub((method, url) => {
      if (url === '/api/me/skills' && method === 'GET') return json([{ skill_id: 1, skill_name: 'Python', level: 'beginner' }]);
      if (method === 'DELETE') return new Response(null, { status: 204 });
    });
    show(<SkillsPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Remove Python' }));
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }));

    expect(await screen.findByText('Python removed')).toBeInTheDocument();
  });
});

describe('catalog', () => {
  it('shows programs with their skills', async () => {
    stub((_m, url) => (url === '/api/programs' ? json([program]) : undefined));
    show(<CatalogPage />);

    expect(await screen.findByText('Cloud Basics')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    stub(() => json([]));
    show(<CatalogPage />);
    expect(await screen.findByText('The catalog is empty')).toBeInTheDocument();
  });
});

describe('my training', () => {
  const assignment = {
    id: 9,
    program,
    status: 'not_started',
    assigned_by_name: 'Maya Manager',
    assigned_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  it('updates status', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'GET' && url === '/api/me/assignments') return json([assignment]);
      if (method === 'PATCH') return json({ ...assignment, status: 'in_progress' });
    });
    show(<TrainingPage />);

    await userEvent.selectOptions(await screen.findByLabelText('Status for Cloud Basics'), 'in_progress');

    expect(await screen.findByText('Cloud Basics: In progress')).toBeInTheDocument();
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === 'PATCH');
    expect(JSON.parse(patch?.[1]?.body as string)).toEqual({ status: 'in_progress' });
  });

  it('shows the API message when a status change is refused', async () => {
    stub((method, url) => {
      if (method === 'GET' && url === '/api/me/assignments') return json([assignment]);
      if (method === 'PATCH') return json({ detail: 'That status change is not allowed.', code: 'invalid_transition' }, 422);
    });
    show(<TrainingPage />);

    await userEvent.selectOptions(await screen.findByLabelText('Status for Cloud Basics'), 'completed');

    expect(await screen.findByRole('alert')).toHaveTextContent('That status change is not allowed.');
  });
});

describe('progress', () => {
  it('shows totals', async () => {
    stub(() => json({ total: 4, not_started: 1, in_progress: 1, completed: 2 }));
    show(<ProgressPage />);
    expect(await screen.findByText('50%')).toBeInTheDocument();
    expect(screen.getByText('2 of 4 programs')).toBeInTheDocument();
  });

  it('shows an empty state when nothing is assigned', async () => {
    stub(() => json({ total: 0, not_started: 0, in_progress: 0, completed: 0 }));
    show(<ProgressPage />);
    expect(await screen.findByText('No training assigned yet')).toBeInTheDocument();
  });

  it('shows an error with retry', async () => {
    stub(() => json({ detail: 'Server problem.', code: 'error' }, 500));
    show(<ProgressPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Server problem.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
