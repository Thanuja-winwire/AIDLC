import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GapOverview, GapReport, User } from '../../api/types';
import { ToastProvider } from '../../ui/States';
import { GapOverviewView } from './GapOverviewView';
import { TeamGapsPage } from './TeamGapsPage';
import { TeamMemberGapsPage } from './TeamMemberGapsPage';
import { Route, Routes } from 'react-router-dom';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const overview: GapOverview = {
  summary: {
    people_compared: 2,
    meeting_all: 1,
    common_gaps: [{ skill_id: 2, skill_name: 'SQL', people_short: 1 }],
  },
  people: [
    { user_id: 3, full_name: 'Eli Employee', job_role_name: 'Software Developer', state: 'compared', required_count: 3, gap_count: 2 },
    { user_id: 4, full_name: 'Una Updated', job_role_name: 'Analyst', state: 'compared', required_count: 1, gap_count: 0 },
    { user_id: 5, full_name: 'Nora NoRole', job_role_name: null, state: 'no_job_role', required_count: 0, gap_count: 0 },
  ],
};

afterEach(() => vi.unstubAllGlobals());

function show(page: JSX.Element) {
  render(
    <MemoryRouter>
      <ToastProvider>{page}</ToastProvider>
    </MemoryRouter>,
  );
}

describe('gap overview view', () => {
  it('shows summary, people results and a separate not-compared list', () => {
    show(<GapOverviewView overview={overview} personPath={(id) => `/gaps/team/${id}`} emptyMessage="No direct reports" />);

    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    expect(screen.getByText('1 person')).toBeInTheDocument();
    expect(screen.getByText('2 of 3 gaps')).toBeInTheDocument();
    expect(screen.getByText('All met')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Eli Employee' })).toHaveAttribute('href', '/gaps/team/3');
    expect(screen.getByText('Not compared')).toBeInTheDocument();
    expect(screen.getByText('No job role')).toBeInTheDocument();
  });

  it('shows the empty message when there are no people', () => {
    show(
      <GapOverviewView
        overview={{ summary: { people_compared: 0, meeting_all: 0, common_gaps: [] }, people: [] }}
        personPath={() => '/'}
        emptyMessage="No direct reports"
      />,
    );
    expect(screen.getByText('No direct reports')).toBeInTheDocument();
  });

  it('says nobody can be compared yet when everyone lacks a job role', () => {
    show(
      <GapOverviewView
        overview={{ summary: { people_compared: 0, meeting_all: 0, common_gaps: [] }, people: [overview.people[2]] }}
        personPath={() => '/'}
        emptyMessage="No direct reports"
      />,
    );
    expect(screen.getByText('Nobody to compare yet')).toBeInTheDocument();
  });
});

describe('team gaps page', () => {
  it('loads the team overview', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(overview)));
    show(<TeamGapsPage />);
    expect(await screen.findByText('Eli Employee')).toBeInTheDocument();
  });
});

describe('team member gaps page', () => {
  const employee: User = {
    id: 3, full_name: 'Eli Employee', email: 'eli@skilltrack.example', role: 'employee', is_active: true,
    department_id: null, department_name: null, manager_id: 2, manager_name: 'Mia', job_role_id: 1, job_role_name: 'Software Developer',
  };
  const report: GapReport = {
    employee,
    state: 'compared',
    skills: [
      {
        skill_id: 2, skill_name: 'SQL', required_level: 'advanced', current_level: null, met: false,
        programs: [{ id: 7, title: 'SQL Deep Dive', assignment_status: null }],
      },
    ],
  };

  it('assigns a suggested program and reloads the report', async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      if (String(url).endsWith('/team/3/assignments') && init?.method === 'POST') return json({ id: 1 }, 201);
      return json(report);
    });
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/gaps/team/3']}>
        <ToastProvider>
          <Routes>
            <Route path="/gaps/team/:id" element={<TeamMemberGapsPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Assign SQL Deep Dive for SQL' }));

    expect(fetchMock.mock.calls.some(([u, i]) => String(u).endsWith('/team/3/assignments') && i?.method === 'POST')).toBe(true);
    expect(screen.getByRole('link', { name: /Back to team/ })).toBeInTheDocument();
  });
});
