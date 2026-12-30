# SkillTrack Components

## Access model

Every signed-in user has the employee features (own skills, training, progress). The Manager and Administrator roles add features on top. Administrators do not get team features.

## `skilltrack-api` components

Layering: routes -> services (business rules) -> database models. There is no repository layer.

| Component | Purpose and responsibilities | Interface | Stories |
|---|---|---|---|
| Core | Configuration, database session, error handling, health check | `/api/health` | - |
| Auth | Password hashing, token issue and check, current-user and role guards | `/api/auth/*` | US-01 |
| Employees | Accounts, role, department, manager, deactivation | `/api/admin/employees` | US-10 |
| Departments | Department records and deletion guard | `/api/admin/departments` | US-09 |
| Skills Catalog | Skill definitions, uniqueness and in-use guard | `/api/skills`, `/api/admin/skills` | US-11 |
| Skill Profiles | A user's own skills and levels | `/api/me/skills` | US-02 |
| Programs | Training programs, linked skills, retire or delete | `/api/programs`, `/api/admin/programs` | US-03, US-12 |
| Assignments | Assignment creation, status changes, progress summary | `/api/me/assignments`, `/api/me/progress` | US-04, US-05, US-07 |
| Team | Direct-report scoping, member review, assignment entry point | `/api/team` | US-06, US-07, US-08 |
| Seed | Demo departments, skills, programs and one account per role | Command line | - |

## `skilltrack-web` components

| Component | Purpose and responsibilities | Interface | Stories |
|---|---|---|---|
| API Client | Single place for HTTP calls, bearer token, error mapping | Typed functions | All |
| Auth | Sign-in page, tab-session token, current user, route guards | `AuthProvider`, `useAuth`, `RequireRole` | US-01 |
| App Shell | Responsive layout and role-based navigation | `AppLayout` | US-01 |
| UI Kit | Buttons, forms, tables, dialogs, badges, loading, empty and error states | Shared React components | All |
| My Development | Skills profile, catalog, my training, progress summary | `/skills`, `/catalog`, `/training`, `/progress` | US-02 to US-05 |
| Team | Team list, member review, assignment form | `/team`, `/team/:employeeId` | US-06 to US-08 |
| Administration | Employees, departments, skills, programs | `/admin/employees`, `/admin/departments`, `/admin/skills`, `/admin/programs` | US-09 to US-12 |

## Data entities (detailed in Functional Design)

`User` (employee record and account), `Department`, `Skill`, `UserSkill`, `TrainingProgram`, `ProgramSkill`, `Assignment`.
