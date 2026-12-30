import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../ui/States';
import { TeamMemberPage } from './TeamMemberPage';
import { TeamPage } from './TeamPage';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const member = {
  id: 7,
  full_name: 'Erin Employee',
  email: 'erin@skilltrack.example',
  role: 'employee',
  is_active: true,
  department_id: 1,
  department_name: 'Engineering',
  manager_id: 2,
  manager_name: 'Maya Manager',
};

const program = {
  id: 5,
  title: 'Cloud Basics',
  description: 'Intro',
  is_active: true,
  skills: [],
  has_assignments: false,
};

const overview = {
  employee: member,
  skills: [{ skill_id: 1, skill_name: 'Python', level: 'expert' }],
  assignments: [],
  summary: { total: 0, not_started: 0, in_progress: 0, completed: 0 },
};

function stub(handler: (method: string, url: string) => Response | undefined) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => handler(init?.method ?? 'GET', url) ?? json([]));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function show(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <Routes>
          <Route path="/team" element={<TeamPage />} />
          <Route path="/team/:id" element={<TeamMemberPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('team list', () => {
  it('lists direct reports with links to their pages', async () => {
    stub((_m, url) => (url === '/api/team' ? json([member]) : undefined));
    show('/team');

    const link = await screen.findByRole('link', { name: 'Erin Employee' });
    expect(link).toHaveAttribute('href', '/team/7');
    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('shows an empty state without reports', async () => {
    stub(() => json([]));
    show('/team');
    expect(await screen.findByText('No direct reports')).toBeInTheDocument();
  });
});

describe('team member review', () => {
  it('shows skills and progress for the member', async () => {
    stub((_m, url) => (url === '/api/team/7' ? json(overview) : undefined));
    show('/team/7');

    expect(await screen.findByRole('heading', { name: 'Erin Employee' })).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Expert')).toBeInTheDocument();
    expect(screen.getByText('No training assigned')).toBeInTheDocument();
  });

  it('shows the API message when the member is not on the team', async () => {
    stub(() => json({ detail: 'That employee is not on your team.', code: 'forbidden' }, 403));
    show('/team/99');
    expect(await screen.findByRole('alert')).toHaveTextContent('That employee is not on your team.');
  });

  it('assigns a program', async () => {
    const fetchMock = stub((method, url) => {
      if (url === '/api/team/7') return json(overview);
      if (url === '/api/programs') return json([program]);
      if (method === 'POST') return json({ id: 1, program, status: 'not_started', assigned_by_name: 'Maya', assigned_at: '', updated_at: '' }, 201);
    });
    show('/team/7');

    await userEvent.click(await screen.findByRole('button', { name: 'Assign training' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.selectOptions(await within(dialog).findByLabelText('Program'), '5');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Assign' }));

    expect(await screen.findByText('Cloud Basics assigned')).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(post?.[0]).toBe('/api/team/7/assignments');
    expect(JSON.parse(post?.[1]?.body as string)).toEqual({ program_id: 5 });
  });

  it('shows the API message for a duplicate assignment and keeps the dialog open', async () => {
    stub((method, url) => {
      if (url === '/api/team/7') return json(overview);
      if (url === '/api/programs') return json([program]);
      if (method === 'POST') return json({ detail: 'Already assigned.', code: 'conflict' }, 409);
    });
    show('/team/7');

    await userEvent.click(await screen.findByRole('button', { name: 'Assign training' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.selectOptions(await within(dialog).findByLabelText('Program'), '5');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Assign' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Already assigned.');
  });

  it('requires choosing a program', async () => {
    stub((_m, url) => (url === '/api/team/7' ? json(overview) : url === '/api/programs' ? json([program]) : undefined));
    show('/team/7');

    await userEvent.click(await screen.findByRole('button', { name: 'Assign training' }));
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByLabelText('Program');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Assign' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Choose a program to assign.');
  });
});
