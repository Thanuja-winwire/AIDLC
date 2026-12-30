# SkillTrack Components — Version 2

## Access model

Every signed-in user has the employee features (own skills, training, progress, skill gaps). The Manager and Administrator access roles add features on top. Administrators do not get team features.

A **job role** is the job position and its required skills. It is separate from the access role and gives no permissions.

## `skilltrack-api` components

Layering: routes -> services (business rules) -> database models. There is no repository layer.

| Component | Purpose and responsibilities | Interface | Stories |
|---|---|---|---|
| Core | Configuration, database session, table creation at startup, error handling, health check | `/api/health` | - |
| Auth | Password hashing, token issue and check, current-user and access-role guards | `/api/auth/*` | US-01 |
| Employees | Accounts, access role, department, manager, job role, deactivation | `/api/admin/employees` | US-10, US-17 |
| Departments | Department records and deletion guard | `/api/admin/departments` | US-09 |
| Skills Catalog | Skill definitions, uniqueness and in-use guard (profiles, programs, job roles) | `/api/skills`, `/api/admin/skills` | US-11 |
| Skill Profiles | A user's own skills and levels | `/api/me/skills` | US-02 |
| Programs | Training programs, linked skills, retire or delete | `/api/programs`, `/api/admin/programs` | US-03, US-12 |
| Assignments | Assignment creation, status changes, progress summary | `/api/me/assignments`, `/api/me/progress` | US-04, US-05, US-07, US-15 |
| Team | Direct-report scoping, member review, assignment entry point | `/api/team` | US-06, US-07, US-08, US-15 |
| Job Roles *(new)* | Job roles, required skills with minimum levels, deletion guard | `/api/admin/job-roles` | US-16 |
| Skill Gap Analysis *(new)* | Gap calculation, program suggestions, team and organisation summaries. Read only | `/api/skill-gaps/*` | US-13, US-14, US-18 |
| Seed | Demo departments, skills, programs, job roles and one account per access role | Command line | - |

## `skilltrack-web` components

| Component | Purpose and responsibilities | Interface | Stories |
|---|---|---|---|
| API Client | Single place for HTTP calls, bearer token, error mapping | Typed functions | All |
| Auth | Sign-in page, tab-session token, current user, route guards | `AuthProvider`, `useAuth`, `RequireRole` | US-01 |
| App Shell | Responsive layout and access-role-based navigation, including one "Skill gaps" menu item | `AppLayout` | US-01, US-13 |
| UI Kit | Buttons, forms, tables, dialogs, badges, loading, empty and error states | Shared React components | All |
| My Development | Skills profile, catalog, my training, progress summary | `/skills`, `/catalog`, `/training`, `/progress` | US-02 to US-05 |
| Team | Team list, member review, assignment form | `/team`, `/team/:id` | US-06 to US-08 |
| Skill Gaps *(new)* | My gaps, Team and Organisation views; person detail; assign a suggested program | `/gaps`, `/gaps/team`, `/gaps/team/:employeeId`, `/gaps/organisation`, `/gaps/organisation/:userId` | US-13 to US-15, US-18 |
| Administration | Employees (with job role), departments, skills, programs, job roles | `/admin/employees`, `/admin/departments`, `/admin/skills`, `/admin/programs`, `/admin/job-roles` | US-09 to US-12, US-16, US-17 |

The Skill Gaps views offered depend on the access role: every user sees My gaps, managers also see Team, and administrators also see Organisation.

## Data entities (detailed in Functional Design)

Existing and unchanged: `User` (employee record and account), `Department`, `Skill`, `UserSkill`, `TrainingProgram`, `ProgramSkill`, `Assignment`.

New: `JobRole`, `JobRoleSkill` (required skill and minimum level), `UserJobRole` (a user's one job role).

Gap results are calculated when read and are not stored.
