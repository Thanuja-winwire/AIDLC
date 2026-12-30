// Mirrors code/api/app/schemas.py.

export type Role = 'employee' | 'manager' | 'admin';
export type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type Status = 'not_started' | 'in_progress' | 'completed';

export const ROLE_LABELS: Record<Role, string> = {
  employee: 'Employee',
  manager: 'Manager',
  admin: 'Administrator',
};

export const LEVEL_LABELS: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
};

export const STATUS_LABELS: Record<Status, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  is_active: boolean;
  department_id: number | null;
  department_name: string | null;
  manager_id: number | null;
  manager_name: string | null;
  job_role_id: number | null;
  job_role_name: string | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface EmployeeCreate {
  full_name: string;
  email: string;
  password: string;
  role: Role;
  department_id?: number | null;
  manager_id?: number | null;
  job_role_id?: number | null;
}

/** Send only changed fields. Null is accepted for department_id, manager_id and job_role_id alone. */
export interface EmployeeUpdate {
  full_name?: string;
  email?: string;
  role?: Role;
  department_id?: number | null;
  manager_id?: number | null;
  job_role_id?: number | null;
  is_active?: boolean;
}

export interface Department {
  id: number;
  name: string;
}

export interface Skill {
  id: number;
  name: string;
}

export interface UserSkill {
  skill_id: number;
  skill_name: string;
  level: Level;
}

export interface Program {
  id: number;
  title: string;
  description: string;
  is_active: boolean;
  skills: Skill[];
  has_assignments: boolean;
}

export interface ProgramCreate {
  title: string;
  description: string;
  skill_ids: number[];
}

export interface ProgramUpdate {
  title?: string;
  description?: string;
  skill_ids?: number[];
  is_active?: boolean;
}

export interface Assignment {
  id: number;
  program: Program;
  status: Status;
  assigned_by_name: string;
  assigned_at: string;
  updated_at: string;
}

export interface ProgressSummary {
  total: number;
  not_started: number;
  in_progress: number;
  completed: number;
}

export interface MemberOverview {
  employee: User;
  skills: UserSkill[];
  assignments: Assignment[];
  summary: ProgressSummary;
}

export interface RequiredSkill {
  skill_id: number;
  skill_name: string;
  minimum_level: Level;
}

export interface JobRole {
  id: number;
  name: string;
  skills: RequiredSkill[];
  has_users: boolean;
}

export interface JobRoleCreate {
  name: string;
  skills: { skill_id: number; minimum_level: Level }[];
}

/** A skills list, when sent, replaces all of the role's required skills. */
export type JobRoleUpdate = Partial<JobRoleCreate>;

// Skill gaps. The API decides whether a skill is met; the web app only displays it.

export type GapState = 'compared' | 'no_job_role' | 'no_required_skills';

export interface SuggestedProgram {
  id: number;
  title: string;
  assignment_status: Status | null;
}

export interface SkillGap {
  skill_id: number;
  skill_name: string;
  required_level: Level;
  current_level: Level | null;
  met: boolean;
  programs: SuggestedProgram[];
}

export interface GapReport {
  employee: User;
  state: GapState;
  skills: SkillGap[];
}

export interface PersonGapRow {
  user_id: number;
  full_name: string;
  job_role_name: string | null;
  state: GapState;
  required_count: number;
  gap_count: number;
}

export interface CommonGap {
  skill_id: number;
  skill_name: string;
  people_short: number;
}

export interface GapSummary {
  people_compared: number;
  meeting_all: number;
  common_gaps: CommonGap[];
}

export interface GapOverview {
  summary: GapSummary;
  people: PersonGapRow[];
}
