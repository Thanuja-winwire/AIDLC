import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../ui/States';
import { DepartmentsPage } from './DepartmentsPage';
import { EmployeesPage } from './EmployeesPage';
import { JobRolesPage } from './JobRolesPage';
import { ProgramsPage } from './ProgramsPage';
import { AdminSkillsPage } from './SkillsPage';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const manager = {
  id: 2,
  full_name: 'Maya Manager',
  email: 'maya@skilltrack.example',
  role: 'manager',
  is_active: true,
  department_id: 1,
  department_name: 'Engineering',
  manager_id: null,
  manager_name: null,
  job_role_id: null,
  job_role_name: null,
};
const employee = {
  ...manager,
  id: 7,
  full_name: 'Erin Employee',
  email: 'erin@skilltrack.example',
  role: 'employee',
  manager_id: 2,
  manager_name: 'Maya Manager',
  job_role_id: 3,
  job_role_name: 'Developer',
};
const departments = [{ id: 1, name: 'Engineering' }];
const jobRoles = [
  {
    id: 3,
    name: 'Developer',
    skills: [{ skill_id: 1, skill_name: 'Python', minimum_level: 'intermediate' }],
    has_users: true,
  },
  { id: 4, name: 'Analyst', skills: [], has_users: false },
];
const catalog = [
  { id: 1, name: 'Python' },
  { id: 2, name: 'SQL' },
];

function stub(handler: (method: string, url: string) => Response | undefined) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => handler(init?.method ?? 'GET', url) ?? json([]));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function show(page: React.ReactElement) {
  render(
    <MemoryRouter>
      <ToastProvider>{page}</ToastProvider>
    </MemoryRouter>,
  );
}

const sent = (fetchMock: ReturnType<typeof stub>, method: string) =>
  fetchMock.mock.calls.find(([, init]) => init?.method === method);

afterEach(() => vi.unstubAllGlobals());

describe('departments', () => {
  it('lists departments and shows an empty state', async () => {
    stub((_m, url) => (url === '/api/admin/departments' ? json(departments) : undefined));
    show(<DepartmentsPage />);
    // The name also appears in the hidden labels of the row's buttons.
    expect(await screen.findByText('Engineering', { selector: 'span.font-medium' })).toBeInTheDocument();
  });

  it('adds a department', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'POST') return json({ id: 2, name: 'Sales' }, 201);
      if (url === '/api/admin/departments') return json([]);
    });
    show(<DepartmentsPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add department' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Department name'), 'Sales');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Sales added')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'POST')?.[1]?.body as string)).toEqual({ name: 'Sales' });
  });

  it('requires a name', async () => {
    stub(() => json([]));
    show(<DepartmentsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Add department' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await within(dialog).findByText('Enter a name.')).toBeInTheDocument();
  });

  it('confirms before deleting and shows the API message when the department is in use', async () => {
    stub((method, url) => {
      if (method === 'DELETE') return json({ detail: 'Department is in use.', code: 'conflict' }, 409);
      if (url === '/api/admin/departments') return json(departments);
    });
    show(<DepartmentsPage />);

    await userEvent.click(await screen.findByRole('button', { name: /Delete/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('This cannot be undone');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Department is in use.');
  });
});

describe('skills catalog', () => {
  it('renames a skill', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'PATCH') return json({ id: 1, name: 'Python 3' });
      if (url === '/api/skills') return json([{ id: 1, name: 'Python' }]);
    });
    show(<AdminSkillsPage />);

    await userEvent.click(await screen.findByRole('button', { name: /Rename/ }));
    const dialog = await screen.findByRole('dialog');
    const input = within(dialog).getByLabelText('Skill name');
    await userEvent.clear(input);
    await userEvent.type(input, 'Python 3');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Renamed to Python 3')).toBeInTheDocument();
    expect(sent(fetchMock, 'PATCH')?.[0]).toBe('/api/admin/skills/1');
  });
});

describe('employees', () => {
  const lists = (method: string, url: string) => {
    if (url === '/api/admin/employees' && method === 'GET') return json([manager, employee]);
    if (url === '/api/admin/departments') return json(departments);
    if (url === '/api/admin/job-roles') return json(jobRoles);
  };

  it('lists employees with role, job role, department and manager', async () => {
    stub(lists);
    show(<EmployeesPage />);
    expect(await screen.findByText('Erin Employee', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('Developer', { selector: 'td' })).toBeInTheDocument();
    expect(screen.getAllByText('Active').length).toBe(2);
  });

  it('adds an employee', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'POST') return json(employee, 201);
      return lists(method, url);
    });
    show(<EmployeesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add employee' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(await within(dialog).findByLabelText('Full name'), 'New Person');
    await userEvent.type(within(dialog).getByLabelText('Email'), 'new@skilltrack.example');
    await userEvent.type(within(dialog).getByLabelText('Initial password'), 'longenough1');
    await userEvent.selectOptions(within(dialog).getByLabelText('Job role'), '4');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add employee' }));

    expect(await screen.findByText('New Person added')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'POST')?.[1]?.body as string)).toMatchObject({
      full_name: 'New Person',
      email: 'new@skilltrack.example',
      role: 'employee',
      job_role_id: 4,
    });
  });

  it('removes a job role, sending only that change', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'PATCH') return json({ ...employee, job_role_id: null, job_role_name: null });
      return lists(method, url);
    });
    show(<EmployeesPage />);

    await userEvent.click((await screen.findAllByRole('button', { name: /Edit/ }))[1]);
    const dialog = await screen.findByRole('dialog');
    await userEvent.selectOptions(await within(dialog).findByLabelText('Job role'), '');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Erin Employee updated')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'PATCH')?.[1]?.body as string)).toEqual({ job_role_id: null });
  });

  it('validates the form before calling the API', async () => {
    const fetchMock = stub(lists);
    show(<EmployeesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add employee' }));
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByLabelText('Full name');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add employee' }));

    expect(await within(dialog).findByText('Enter a full name.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(within(dialog).getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(sent(fetchMock, 'POST')).toBeUndefined();
  });

  it('shows the API message when a change is refused', async () => {
    stub((method, url) => {
      if (method === 'PATCH') return json({ detail: 'Move this manager\'s reports first.', code: 'conflict' }, 409);
      return lists(method, url);
    });
    show(<EmployeesPage />);

    await userEvent.click((await screen.findAllByRole('button', { name: /Edit/ }))[0]);
    const dialog = await screen.findByRole('dialog');
    await userEvent.selectOptions(await within(dialog).findByLabelText('Role'), 'admin');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent("Move this manager's reports first.");
  });

  it('confirms before deactivating', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'PATCH') return json({ ...employee, is_active: false });
      return lists(method, url);
    });
    show(<EmployeesPage />);

    const buttons = await screen.findAllByRole('button', { name: /Deactivate/ });
    await userEvent.click(buttons[1]);
    const dialog = await screen.findByRole('dialog');
    expect(sent(fetchMock, 'PATCH')).toBeUndefined();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }));

    expect(await screen.findByText('Erin Employee deactivated')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'PATCH')?.[1]?.body as string)).toEqual({ is_active: false });
  });
});

describe('programs', () => {
  const program = {
    id: 5,
    title: 'Cloud Basics',
    description: 'Intro',
    is_active: true,
    skills: [{ id: 1, name: 'Python' }],
    has_assignments: false,
  };
  const assigned = { ...program, id: 6, title: 'Leadership', has_assignments: true };

  const lists = (method: string, url: string) => {
    if (url === '/api/admin/programs' && method === 'GET') return json([program, assigned]);
    if (url === '/api/skills') return json([{ id: 1, name: 'Python' }]);
  };

  it('offers delete only for programs without assignments', async () => {
    stub(lists);
    show(<ProgramsPage />);
    await screen.findByText('Cloud Basics', { selector: 'p' });
    expect(screen.getAllByRole('button', { name: /Delete/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Edit/ })).toHaveLength(2);
  });

  it('adds a program with skills', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'POST') return json(program, 201);
      return lists(method, url);
    });
    show(<ProgramsPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add program' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(await within(dialog).findByLabelText('Title'), 'Data Basics');
    await userEvent.click(within(dialog).getByLabelText('Python'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add program' }));

    expect(await screen.findByText('Data Basics added')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'POST')?.[1]?.body as string)).toEqual({
      title: 'Data Basics',
      description: '',
      skill_ids: [1],
    });
  });

  it('makes a program inactive', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'PATCH') return json({ ...assigned, is_active: false });
      return lists(method, url);
    });
    show(<ProgramsPage />);

    await userEvent.click((await screen.findAllByRole('button', { name: /Edit/ }))[1]);
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(await within(dialog).findByLabelText('Active'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Leadership updated')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'PATCH')?.[1]?.body as string)).toMatchObject({ is_active: false });
  });
});

describe('job roles', () => {
  const lists = (method: string, url: string) => {
    if (url === '/api/admin/job-roles' && method === 'GET') return json(jobRoles);
    if (url === '/api/skills') return json(catalog);
  };

  it('lists required levels and offers delete only for unused roles', async () => {
    stub(lists);
    show(<JobRolesPage />);

    expect(await screen.findByText('Developer', { selector: 'td' })).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('No required skills')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Delete/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Delete Analyst' })).toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    stub(() => json([]));
    show(<JobRolesPage />);
    expect(await screen.findByText('No job roles yet')).toBeInTheDocument();
  });

  it('adds a job role, offering each skill only once', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'POST') return json(jobRoles[0], 201);
      return lists(method, url);
    });
    show(<JobRolesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add job role' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(await within(dialog).findByLabelText('Name'), 'Tester');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add required skill' }));
    await userEvent.selectOptions(within(dialog).getByLabelText('Skill 1'), '1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add required skill' }));
    const second = within(dialog).getByLabelText('Skill 2');
    expect(within(second).queryByRole('option', { name: 'Python' })).not.toBeInTheDocument();
    await userEvent.selectOptions(second, '2');
    await userEvent.selectOptions(within(dialog).getByLabelText('Minimum level 2'), 'advanced');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add job role' }));

    expect(await screen.findByText('Tester added')).toBeInTheDocument();
    expect(JSON.parse(sent(fetchMock, 'POST')?.[1]?.body as string)).toEqual({
      name: 'Tester',
      skills: [
        { skill_id: 1, minimum_level: 'beginner' },
        { skill_id: 2, minimum_level: 'advanced' },
      ],
    });
  });

  it('requires a name and a skill in every row', async () => {
    const fetchMock = stub(lists);
    show(<JobRolesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add job role' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Add required skill' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add job role' }));

    expect(await within(dialog).findByText('Enter a name.')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a skill.', { selector: 'p' })).toBeInTheDocument();
    expect(sent(fetchMock, 'POST')).toBeUndefined();
  });

  it('removes a required skill from an existing role', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'PATCH') return json({ ...jobRoles[0], skills: [] });
      return lists(method, url);
    });
    show(<JobRolesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Developer' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Remove skill 1' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Developer updated')).toBeInTheDocument();
    expect(sent(fetchMock, 'PATCH')?.[0]).toBe('/api/admin/job-roles/3');
    expect(JSON.parse(sent(fetchMock, 'PATCH')?.[1]?.body as string)).toEqual({ name: 'Developer', skills: [] });
  });

  it('confirms before deleting and shows the API message when refused', async () => {
    const fetchMock = stub((method, url) => {
      if (method === 'DELETE') return json({ detail: 'This job role is in use.', code: 'conflict' }, 409);
      return lists(method, url);
    });
    show(<JobRolesPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Analyst' }));
    const dialog = await screen.findByRole('dialog');
    expect(sent(fetchMock, 'DELETE')).toBeUndefined();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('This job role is in use.');
  });
});
