# SkillTrack Component Methods — Version 2

Signatures and purpose only. Detailed business rules are defined in Functional Design.

## API service methods

`db` is the database session and `actor` is the signed-in `User`.

| Component | Method | Purpose |
|---|---|---|
| Auth | `login(db, email: str, password: str) -> TokenResponse` | Check credentials and issue a token |
| Auth | `get_current_user(token: str, db) -> User` | Resolve the token to an active user |
| Auth | `require_role(*roles: Role) -> Dependency` | Restrict a route to access roles |
| Employees | `list_employees(db) -> list[User]` | All accounts |
| Employees | `get_employee(db, id: int) -> User` | One account |
| Employees | `create_employee(db, data: EmployeeCreate) -> User` | Create with initial password and optional job role |
| Employees | `update_employee(db, actor, id: int, data: EmployeeUpdate) -> User` | Edit, set or clear job role, deactivate or reactivate |
| Departments | `list_departments(db) -> list[Department]` | All departments |
| Departments | `create_department(db, data: NameIn) -> Department` | Add |
| Departments | `rename_department(db, id: int, data: NameIn) -> Department` | Rename |
| Departments | `delete_department(db, id: int) -> None` | Delete if unused |
| Skills Catalog | `list_skills(db) -> list[Skill]` | All skills |
| Skills Catalog | `create_skill(db, data: NameIn) -> Skill` | Add |
| Skills Catalog | `rename_skill(db, id: int, data: NameIn) -> Skill` | Rename |
| Skills Catalog | `delete_skill(db, id: int) -> None` | Delete if unused by profiles, programs and job roles |
| Skill Profiles | `list_user_skills(db, user_id: int) -> list[UserSkill]` | Read a profile |
| Skill Profiles | `add_skill(db, actor, data: UserSkillCreate) -> UserSkill` | Add to own profile |
| Skill Profiles | `change_level(db, actor, skill_id: int, level: Level) -> UserSkill` | Change level |
| Skill Profiles | `remove_skill(db, actor, skill_id: int) -> None` | Remove |
| Programs | `list_programs(db, include_inactive: bool) -> list[TrainingProgram]` | Catalog or admin list |
| Programs | `create_program(db, data: ProgramCreate) -> TrainingProgram` | Add |
| Programs | `update_program(db, id: int, data: ProgramUpdate) -> TrainingProgram` | Edit, retire or reactivate |
| Programs | `delete_program(db, id: int) -> None` | Delete if never assigned |
| Assignments | `list_assignments(db, user_id: int) -> list[Assignment]` | A user's assignments |
| Assignments | `create_assignment(db, actor, employee: User, program_id: int) -> Assignment` | Assign a program |
| Assignments | `update_status(db, actor, id: int, status: Status) -> Assignment` | Record own progress |
| Assignments | `summarize(db, user_id: int) -> ProgressSummary` | Total and count by status |
| Team | `list_direct_reports(db, manager: User) -> list[User]` | Active direct reports |
| Team | `get_report(db, manager: User, employee_id: int) -> User` | Team-scope check |
| Team | `get_member_overview(db, manager: User, employee_id: int) -> MemberOverview` | Skills, assignments and summary |
| Job Roles | `list_job_roles(db) -> list[JobRole]` | All job roles with required skills |
| Job Roles | `create_job_role(db, data: JobRoleCreate) -> JobRole` | Add |
| Job Roles | `update_job_role(db, id: int, data: JobRoleUpdate) -> JobRole` | Rename or replace the required skills |
| Job Roles | `delete_job_role(db, id: int) -> None` | Delete if no user has it |
| Skill Gap Analysis | `get_report(db, user: User) -> GapReport` | One person's gaps and suggestions |
| Skill Gap Analysis | `get_overview(db, users: list[User]) -> GapOverview` | Summary and one row per person |
| Skill Gap Analysis | `get_team_overview(db, manager: User) -> GapOverview` | Active direct reports |
| Skill Gap Analysis | `get_team_member_report(db, manager: User, employee_id: int) -> GapReport` | Team-scope check, then report |
| Skill Gap Analysis | `get_organisation_overview(db) -> GapOverview` | All active users |
| Skill Gap Analysis | `get_organisation_member_report(db, user_id: int) -> GapReport` | Any active user |

## API endpoints (the contract between the two units)

All paths start with `/api`. "Any" means any signed-in user.

| Method and path | Access | Request | Success response |
|---|---|---|---|
| `GET /api/health` | Public | - | `{status}` |
| `POST /api/auth/login` | Public | `{email, password}` | `TokenResponse` |
| `GET /api/auth/me` | Any | - | `UserOut` |
| `GET /api/skills` | Any | - | `SkillOut[]` |
| `GET /api/programs` | Any | - | `ProgramOut[]` (active only) |
| `GET /api/me/skills` | Any | - | `UserSkillOut[]` |
| `POST /api/me/skills` | Any | `{skill_id, level}` | `UserSkillOut` (201) |
| `PATCH /api/me/skills/{skill_id}` | Any | `{level}` | `UserSkillOut` |
| `DELETE /api/me/skills/{skill_id}` | Any | - | 204 |
| `GET /api/me/assignments` | Any | - | `AssignmentOut[]` |
| `PATCH /api/me/assignments/{id}` | Any (owner) | `{status}` | `AssignmentOut` |
| `GET /api/me/progress` | Any | - | `ProgressSummary` |
| `GET /api/team` | Manager | - | `UserOut[]` |
| `GET /api/team/{employee_id}` | Manager | - | `MemberOverview` |
| `POST /api/team/{employee_id}/assignments` | Manager | `{program_id}` | `AssignmentOut` (201) |
| `GET /api/admin/employees` | Admin | - | `UserOut[]` |
| `POST /api/admin/employees` | Admin | `EmployeeCreate` | `UserOut` (201) |
| `GET /api/admin/employees/{id}` | Admin | - | `UserOut` |
| `PATCH /api/admin/employees/{id}` | Admin | `EmployeeUpdate` | `UserOut` |
| `GET /api/admin/departments` | Admin | - | `DepartmentOut[]` |
| `POST /api/admin/departments` | Admin | `{name}` | `DepartmentOut` (201) |
| `PATCH /api/admin/departments/{id}` | Admin | `{name}` | `DepartmentOut` |
| `DELETE /api/admin/departments/{id}` | Admin | - | 204 |
| `POST /api/admin/skills` | Admin | `{name}` | `SkillOut` (201) |
| `PATCH /api/admin/skills/{id}` | Admin | `{name}` | `SkillOut` |
| `DELETE /api/admin/skills/{id}` | Admin | - | 204 |
| `GET /api/admin/programs` | Admin | - | `ProgramOut[]` (all) |
| `POST /api/admin/programs` | Admin | `ProgramCreate` | `ProgramOut` (201) |
| `PATCH /api/admin/programs/{id}` | Admin | `ProgramUpdate` | `ProgramOut` |
| `DELETE /api/admin/programs/{id}` | Admin | - | 204 |
| `GET /api/admin/job-roles` *(new)* | Admin | - | `JobRoleOut[]` |
| `POST /api/admin/job-roles` *(new)* | Admin | `JobRoleCreate` | `JobRoleOut` (201) |
| `PATCH /api/admin/job-roles/{id}` *(new)* | Admin | `JobRoleUpdate` | `JobRoleOut` |
| `DELETE /api/admin/job-roles/{id}` *(new)* | Admin | - | 204 |
| `GET /api/skill-gaps/me` *(new)* | Any | - | `GapReport` |
| `GET /api/skill-gaps/team` *(new)* | Manager | - | `GapOverview` |
| `GET /api/skill-gaps/team/{employee_id}` *(new)* | Manager | - | `GapReport` |
| `GET /api/skill-gaps/organisation` *(new)* | Admin | - | `GapOverview` |
| `GET /api/skill-gaps/organisation/{user_id}` *(new)* | Admin | - | `GapReport` |

Assigning a suggested program uses the existing `POST /api/team/{employee_id}/assignments`, so the same assignment rules apply.

## Shared types

| Type | Fields |
|---|---|
| `Role` | `employee`, `manager`, `admin` |
| `Level` | `beginner`, `intermediate`, `advanced`, `expert` (lowest to highest) |
| `Status` | `not_started`, `in_progress`, `completed` |
| `TokenResponse` | `access_token, token_type, user: UserOut` |
| `UserOut` | `id, full_name, email, role, is_active, department_id, department_name, manager_id, manager_name, job_role_id, job_role_name` |
| `EmployeeCreate` | `full_name, email, password, role, department_id?, manager_id?, job_role_id?` |
| `EmployeeUpdate` | any of `full_name, email, role, department_id, manager_id, job_role_id, is_active`. A null `job_role_id` removes the job role |
| `DepartmentOut`, `SkillOut` | `id, name` |
| `UserSkillOut` | `skill_id, skill_name, level` |
| `ProgramOut` | `id, title, description, is_active, skills: SkillOut[], has_assignments` |
| `ProgramCreate` | `title, description, skill_ids` |
| `ProgramUpdate` | any of `title, description, skill_ids, is_active` |
| `AssignmentOut` | `id, program: ProgramOut, status, assigned_by_name, assigned_at, updated_at` |
| `ProgressSummary` | `total, not_started, in_progress, completed` |
| `MemberOverview` | `employee: UserOut, skills: UserSkillOut[], assignments: AssignmentOut[], summary: ProgressSummary` |
| `RequiredSkillIn` *(new)* | `skill_id, minimum_level` |
| `RequiredSkillOut` *(new)* | `skill_id, skill_name, minimum_level` |
| `JobRoleOut` *(new)* | `id, name, skills: RequiredSkillOut[], has_users` |
| `JobRoleCreate` *(new)* | `name, skills: RequiredSkillIn[]` (may be empty) |
| `JobRoleUpdate` *(new)* | any of `name, skills`. `skills` replaces the whole list |
| `GapState` *(new)* | `compared`, `no_job_role`, `no_required_skills` |
| `SuggestedProgram` *(new)* | `id, title, assignment_status: Status or null` |
| `SkillGapOut` *(new)* | `skill_id, skill_name, required_level, current_level: Level or null, met, programs: SuggestedProgram[]` (empty when met) |
| `GapReport` *(new)* | `employee: UserOut, state: GapState, skills: SkillGapOut[]` |
| `PersonGapRow` *(new)* | `user_id, full_name, job_role_name, state: GapState, required_count, gap_count` |
| `CommonGap` *(new)* | `skill_id, skill_name, people_short` |
| `GapSummary` *(new)* | `people_compared, meeting_all, common_gaps: CommonGap[]` |
| `GapOverview` *(new)* | `summary: GapSummary, people: PersonGapRow[]` |

People whose state is not `compared` appear in `people` but are left out of the summary counts.

## Errors

Errors use `{detail: string, code: string}`, including validation errors.

| Status | Meaning |
|---|---|
| 401 | Wrong credentials, missing or expired session, or deactivated account |
| 403 | Access role not allowed, or employee outside the manager's team |
| 404 | Record not found |
| 409 | Duplicate value, or record in use |
| 422 | Invalid input |

## Web methods

| Component | Method | Purpose |
|---|---|---|
| API Client | `request<T>(method, path, body?) -> Promise<T>` | Send a request, attach token, raise `ApiError` |
| API Client | One typed function per endpoint above | Keep paths in one place |
| Auth | `login(email, password) -> Promise<void>` | Sign in and store the token for the tab session |
| Auth | `logout() -> void` | Clear the session |
| Auth | `useAuth() -> {user, loading, login, logout}` | Current session |
| Auth | `RequireRole({roles}) -> JSX.Element` | Guard a route |
