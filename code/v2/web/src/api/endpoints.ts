// Every API path used by the web app. Paths are relative to the /api base URL.
import { request } from './client';
import type {
  Assignment,
  Department,
  EmployeeCreate,
  EmployeeUpdate,
  GapOverview,
  GapReport,
  JobRole,
  JobRoleCreate,
  JobRoleUpdate,
  Level,
  MemberOverview,
  Program,
  ProgramCreate,
  ProgramUpdate,
  ProgressSummary,
  Skill,
  Status,
  TokenResponse,
  User,
  UserSkill,
} from './types';

export const authApi = {
  login: (email: string, password: string) =>
    request<TokenResponse>('POST', '/auth/login', { email, password }),
  me: () => request<User>('GET', '/auth/me'),
};

export const catalogApi = {
  skills: () => request<Skill[]>('GET', '/skills'),
  programs: () => request<Program[]>('GET', '/programs'),
};

export const meApi = {
  skills: () => request<UserSkill[]>('GET', '/me/skills'),
  addSkill: (skill_id: number, level: Level) =>
    request<UserSkill>('POST', '/me/skills', { skill_id, level }),
  changeLevel: (skillId: number, level: Level) =>
    request<UserSkill>('PATCH', `/me/skills/${skillId}`, { level }),
  removeSkill: (skillId: number) => request<void>('DELETE', `/me/skills/${skillId}`),
  assignments: () => request<Assignment[]>('GET', '/me/assignments'),
  updateStatus: (assignmentId: number, status: Status) =>
    request<Assignment>('PATCH', `/me/assignments/${assignmentId}`, { status }),
  progress: () => request<ProgressSummary>('GET', '/me/progress'),
};

export const teamApi = {
  list: () => request<User[]>('GET', '/team'),
  member: (employeeId: number) => request<MemberOverview>('GET', `/team/${employeeId}`),
  assign: (employeeId: number, program_id: number) =>
    request<Assignment>('POST', `/team/${employeeId}/assignments`, { program_id }),
};

export const gapsApi = {
  mine: () => request<GapReport>('GET', '/skill-gaps/me'),
  team: () => request<GapOverview>('GET', '/skill-gaps/team'),
  teamMember: (employeeId: number) => request<GapReport>('GET', `/skill-gaps/team/${employeeId}`),
  organisation: () => request<GapOverview>('GET', '/skill-gaps/organisation'),
  organisationMember: (userId: number) =>
    request<GapReport>('GET', `/skill-gaps/organisation/${userId}`),
};

export const adminApi = {
  employees: () => request<User[]>('GET', '/admin/employees'),
  employee: (id: number) => request<User>('GET', `/admin/employees/${id}`),
  createEmployee: (data: EmployeeCreate) => request<User>('POST', '/admin/employees', data),
  updateEmployee: (id: number, data: EmployeeUpdate) =>
    request<User>('PATCH', `/admin/employees/${id}`, data),

  departments: () => request<Department[]>('GET', '/admin/departments'),
  createDepartment: (name: string) => request<Department>('POST', '/admin/departments', { name }),
  renameDepartment: (id: number, name: string) =>
    request<Department>('PATCH', `/admin/departments/${id}`, { name }),
  deleteDepartment: (id: number) => request<void>('DELETE', `/admin/departments/${id}`),

  createSkill: (name: string) => request<Skill>('POST', '/admin/skills', { name }),
  renameSkill: (id: number, name: string) => request<Skill>('PATCH', `/admin/skills/${id}`, { name }),
  deleteSkill: (id: number) => request<void>('DELETE', `/admin/skills/${id}`),

  programs: () => request<Program[]>('GET', '/admin/programs'),
  createProgram: (data: ProgramCreate) => request<Program>('POST', '/admin/programs', data),
  updateProgram: (id: number, data: ProgramUpdate) =>
    request<Program>('PATCH', `/admin/programs/${id}`, data),
  deleteProgram: (id: number) => request<void>('DELETE', `/admin/programs/${id}`),

  jobRoles: () => request<JobRole[]>('GET', '/admin/job-roles'),
  createJobRole: (data: JobRoleCreate) => request<JobRole>('POST', '/admin/job-roles', data),
  updateJobRole: (id: number, data: JobRoleUpdate) =>
    request<JobRole>('PATCH', `/admin/job-roles/${id}`, data),
  deleteJobRole: (id: number) => request<void>('DELETE', `/admin/job-roles/${id}`),
};
