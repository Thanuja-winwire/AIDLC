# Frontend Components: skilltrack-web (Version 2)

Existing screens are described as built. Items marked *(new)* or *(changed)* are version 2 work.

## Component hierarchy

```text
App
  AuthProvider
    ToastProvider
      LoginPage
      RequireRole
        AppLayout (sidebar)                              (changed)
          ProgressPage, SkillsPage, CatalogPage, TrainingPage
          TeamPage, TeamMemberPage -> AssignDialog        [manager]
          EmployeesPage -> EmployeeDialog (changed)       [admin]
          DepartmentsPage, AdminSkillsPage -> NameCatalog [admin]
          ProgramsPage -> ProgramDialog                   [admin]
          JobRolesPage -> JobRoleDialog (new)             [admin]
          SkillGapsLayout (new: view tabs)
            MyGapsPage -> GapReportView
            TeamGapsPage -> GapOverviewView               [manager]
            TeamMemberGapsPage -> GapReportView           [manager]
            OrganisationGapsPage -> GapOverviewView       [admin]
            OrganisationMemberGapsPage -> GapReportView   [admin]
```

## Routes and API use

| Route | Component | API calls |
|---|---|---|
| `/login` | LoginPage | `POST /auth/login` (session restore: `GET /auth/me`) |
| `/progress` | ProgressPage | `GET /me/progress` |
| `/skills` | SkillsPage | `GET /me/skills`, `GET /skills`, `POST/PATCH/DELETE /me/skills` |
| `/catalog` | CatalogPage | `GET /programs` |
| `/training` | TrainingPage | `GET/PATCH /me/assignments` |
| `/team` | TeamPage | `GET /team` |
| `/team/:id` | TeamMemberPage, AssignDialog | `GET /team/{id}`, `GET /programs`, `POST /team/{id}/assignments` |
| `/admin/employees` | EmployeesPage, EmployeeDialog | employees, departments, job roles |
| `/admin/departments` | DepartmentsPage | `/admin/departments` |
| `/admin/skills` | AdminSkillsPage | `GET /skills`, `/admin/skills` |
| `/admin/programs` | ProgramsPage, ProgramDialog | `/admin/programs`, `GET /skills` |
| `/admin/job-roles` *(new)* | JobRolesPage, JobRoleDialog | `/admin/job-roles`, `GET /skills` |
| `/gaps` *(new)* | Redirect (WR-04) | - |
| `/gaps/me` *(new)* | MyGapsPage | `GET /skill-gaps/me` |
| `/gaps/team` *(new)* | TeamGapsPage | `GET /skill-gaps/team` |
| `/gaps/team/:id` *(new)* | TeamMemberGapsPage | `GET /skill-gaps/team/{id}`, `POST /team/{id}/assignments` |
| `/gaps/organisation` *(new)* | OrganisationGapsPage | `GET /skill-gaps/organisation` |
| `/gaps/organisation/:userId` *(new)* | OrganisationMemberGapsPage | `GET /skill-gaps/organisation/{user_id}` |

All API paths start with `/api`.

## Navigation *(changed)*

| Sidebar section | Links | Shown to |
|---|---|---|
| My development | Progress, Skills, Catalog, My Training | Everyone |
| Analysis *(new)* | Skill gaps | Everyone |
| Manage team | Team | Manager |
| Administration | Employees, Departments, Skills catalog, Programs, Job roles *(new)* | Administrator |

## Shared components

| Component | Props | State |
|---|---|---|
| Button | variant, size, busy | - |
| TextField, TextAreaField, SelectField | label, value, error, hint | - |
| Card, PageHeader | title, description, action | - |
| Dialog, ConfirmDialog | title, onClose, onConfirm, busy, error | Traps focus; Escape closes |
| Badge, LevelBadge, StatusBadge | tone, level or status | - |
| Loading, EmptyState, ErrorState, Alert | message, onRetry | - |

## Existing page components

| Component | Props | State |
|---|---|---|
| ProgressOverview | summary | - |
| AssignDialog | employeeId, employeeName, onClose, onAssigned | chosen program, busy, error |
| NameCatalog | labels, load, create, rename, remove | open dialog |
| ProgramDialog | program?, onClose, onSaved | title, description, skills, active, errors |
| EmployeeDialog *(changed)* | employee?, onClose, onSaved | existing fields plus job role |

## Changes to existing screens

- **EmployeeDialog**: a "Job role" selection after "Role", with "No job role" first (WR-12).
- **EmployeesPage**: a "Job role" column, showing a dash when there is none.
- **Skills catalog**: no screen change. The API's refusal for a skill used by a job role appears in the delete dialog.

## New components

### JobRolesPage

A table of name, required skills (each with its level) and actions. "Add job role" in the header. Delete is offered only when `has_users` is false (WR-14). Empty state: "No job roles yet".

### JobRoleDialog

| Item | Detail |
|---|---|
| Props | jobRole?, onClose, onSaved |
| State | name, skill rows (skill, level), field errors, busy, error |
| Layout | Name field, one row per required skill with skill, minimum level and "Remove", then "Add required skill" |
| Rules | WR-11. A new row defaults to Beginner |

### SkillGapsLayout

Tabs for the views the user may open: My gaps; Team for managers; Organisation for administrators. Employees see no tabs.

### GapOverviewView

| Item | Detail |
|---|---|
| Props | overview, personPath(userId), emptyMessage |
| Summary cards | "Meeting all requirements: N of M compared"; "Most often short": every short skill with its number of people |
| People table | Name (link), job role, result: "All met" or "2 of 3 gaps" |
| Not compared | Separate list with the reason: "No job role" or "No required skills" |
| Empty | No people: "No direct reports". Nobody compared: "Nobody to compare yet". No gaps: "Everyone compared meets their requirements" |

### GapReportView

| Item | Detail |
|---|---|
| Props | report, isOwn, onAssign? (manager's team view only) |
| State | program being assigned, error per program |
| Header | Job role and "X of Y requirements met" |
| Skill row | Skill name, "Required: level", "Current: level" or "Not recorded", and "✓ Met" or "! Gap" |
| Under a gap | Suggested programs with status badge or "Assign" button, or "No training program available" |
| Empty | `no_job_role`: "No job role yet" (own view adds "An administrator can assign one"). `no_required_skills`: "This job role has no required skills yet" |

Pages for one person show the name as the title and a "Back to team" or "Back to organisation" link. An "Assign" button's accessible name includes the program and skill.

## API client additions

- Types: `JobRole`, `RequiredSkill`, `GapReport`, `SkillGap`, `SuggestedProgram`, `GapOverview`; `User` gains `job_role_id` and `job_role_name`.
- Functions: list, create, update and delete job roles; own, team, team member, organisation and organisation member gaps.

## Styling and layout

- Tailwind CSS, continuing the existing clean light theme, indigo accent, sidebar, cards and tables. There is no Figma design.
- Gaps use an amber badge and met skills a green one, always with text and icon (WR-19).
- Below large widths the sidebar collapses behind a "Menu" button, summary cards stack, and tables scroll sideways.
- Interactive controls have visible hover, focus and disabled states.
