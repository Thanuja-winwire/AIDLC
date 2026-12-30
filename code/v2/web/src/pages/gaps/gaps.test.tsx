import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/client';
import type { GapReport, User } from '../../api/types';
import { ToastProvider } from '../../ui/States';
import { GapReportView } from './GapReportView';
import { MyGapsPage } from './MyGapsPage';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const employee: User = {
  id: 3,
  full_name: 'Eli Employee',
  email: 'eli@skilltrack.example',
  role: 'employee',
  is_active: true,
  department_id: null,
  department_name: null,
  manager_id: null,
  manager_name: null,
  job_role_id: 1,
  job_role_name: 'Software Developer',
};

const report: GapReport = {
  employee,
  state: 'compared',
  skills: [
    { skill_id: 1, skill_name: 'Python', required_level: 'intermediate', current_level: 'advanced', met: true, programs: [] },
    {
      skill_id: 2,
      skill_name: 'SQL',
      required_level: 'advanced',
      current_level: null,
      met: false,
      programs: [
        { id: 7, title: 'SQL Deep Dive', assignment_status: null },
        { id: 8, title: 'Data Basics', assignment_status: 'in_progress' },
      ],
    },
    { skill_id: 3, skill_name: 'Docker', required_level: 'beginner', current_level: 'beginner', met: false, programs: [] },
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

describe('my skill gaps', () => {
  it('loads and shows the report', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(report)));
    show(<MyGapsPage />);

    expect(await screen.findByText('Software Developer')).toBeInTheDocument();
    expect(screen.getByText('1 of 3 requirements met')).toBeInTheDocument();
  });

  it('shows the API message with a retry when loading fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ detail: 'Server problem.', code: 'error' }, 500)));
    show(<MyGapsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Server problem.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('gap report view', () => {
  it('lists gaps before met skills and marks each with text', () => {
    show(<GapReportView report={report} isOwn />);

    const names = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(names).toEqual(['Docker', 'SQL', 'Python']);
    expect(screen.getAllByText('Gap')).toHaveLength(2);
    expect(screen.getByText('Met')).toBeInTheDocument();
    expect(screen.getByText(/Not recorded/)).toBeInTheDocument();
  });

  it('shows status for an assigned program and no Assign button for the employee', () => {
    show(<GapReportView report={report} isOwn />);

    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Assign/ })).not.toBeInTheDocument();
    expect(screen.getByText('No training program available')).toBeInTheDocument();
  });

  it('offers Assign only for unassigned programs when an assign action is given', async () => {
    const onAssign = vi.fn(async () => {});
    show(<GapReportView report={report} isOwn={false} onAssign={onAssign} />);

    expect(screen.getAllByRole('button', { name: /Assign/ })).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Assign SQL Deep Dive for SQL' }));
    expect(onAssign).toHaveBeenCalledWith(7);
  });

  it('shows the API message beside the program when assigning fails', async () => {
    const onAssign = vi.fn(async () => {
      throw new ApiError(409, 'conflict', 'Cannot assign.');
    });
    show(<GapReportView report={report} isOwn={false} onAssign={onAssign} />);

    await userEvent.click(screen.getByRole('button', { name: 'Assign SQL Deep Dive for SQL' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot assign.');
  });

  it('explains when there is no job role', () => {
    show(<GapReportView report={{ employee, state: 'no_job_role', skills: [] }} isOwn />);
    expect(screen.getByText('No job role yet')).toBeInTheDocument();
    expect(screen.getByText(/An administrator can assign one/)).toBeInTheDocument();
  });

  it('explains when the job role has no required skills', () => {
    show(<GapReportView report={{ employee, state: 'no_required_skills', skills: [] }} isOwn />);
    expect(screen.getByText('This job role has no required skills yet')).toBeInTheDocument();
  });
});
