# Requirements Document — SkillTrack

## Intent Analysis

- **User Request**: Build SkillTrack — an employee skill management system with Employee, Manager, and Administrator roles; skills profiles, training programs, assignments, progress tracking, and admin management of employees, programs, and departments.
- **Request Type**: New project (greenfield)
- **Scope Estimate**: Multiple components (Python API + web UI), core MVP
- **Complexity Estimate**: Moderate domain, Simple workflow depth
- **Workflow Type**: Simple
- **Target Completion**: <20 minutes

## Clarifying Decisions

| Topic | Decision |
|-------|----------|
| Delivery channel | Web application (browser) |
| Technology | Python API with a separate web frontend |
| First release scope | Core MVP only (no dashboards, quizzes, or certifications in v1) |

## Functional Requirements

### Authentication and roles

- Users sign in with email and password (demo-ready seeded accounts acceptable for MVP).
- Role-based access control with exactly three roles: **Employee**, **Manager**, **Administrator**.
- Each user sees only actions and data allowed for their role.

### Employee

- View and maintain a personal **skills profile** (skills, proficiency or status per skill).
- Browse available **training programs** in the catalog.
- View **assigned training** and mark or record **progress** (e.g. not started, in progress, completed).
- See a simple **development progress** summary (assignments and completion status).

### Manager

- View **direct reports** or team members they manage (assignment of reports may be admin-defined).
- **Assign training programs** to employees on their team.
- **Review employee skills** and training progress for their team.

### Administrator

- **Manage employees** (create, update, deactivate; assign department and manager where applicable).
- **Manage departments** (CRUD).
- **Manage training programs** (CRUD: title, description, linked skills optional for MVP).
- **Manage skills catalog** (CRUD skill definitions used in profiles).

### Cross-cutting

- Managers only assign programs that exist in the catalog; employees only complete assigned items.
- Admin changes to org structure (department, manager) affect what managers can see and assign.

## Non-Functional Requirements

- **Usability**: Polished, responsive web UI suitable for desktop; clear navigation by role.
- **Security**: Passwords stored hashed; authenticated API; authorization enforced on every sensitive operation.
- **Maintainability**: Clear separation between API and web client; typed frontend where practical.
- **Deployability**: Runnable locally with documented setup; SQLite or file DB acceptable for MVP dev.
- **Performance**: Comfortable for small org demos (tens to low hundreds of users), sub-second typical page loads on local/dev.

## User Scenarios

1. **Employee completes assigned training**: Employee logs in → opens My Training → updates progress on an assignment → sees updated summary.
2. **Manager assigns program**: Manager logs in → selects team member → assigns catalog program → employee sees new assignment.
3. **Admin onboards employee**: Admin creates department → creates employee → sets manager → employee and manager dashboards reflect relationship.
4. **Admin publishes program**: Admin creates training program → manager assigns it → employee progresses through it.

## Technical Stack

| Layer | Choice | Notes |
|-------|--------|--------|
| API | Python 3.11+, **FastAPI** | REST JSON API, OpenAPI-friendly |
| Persistence | **SQLAlchemy** + SQLite (dev) | Schema supports employees, departments, skills, programs, assignments, progress |
| Auth | JWT bearer tokens | Role claims embedded; refresh optional for MVP |
| Web app | **React** + **TypeScript** + **Vite** | SPA calling API |
| Styling | **Tailwind CSS** | Meets product-quality UI baseline |
| Local wiring | Vite dev proxy to API | Default ports documented for one-command dev experience |

## Deployment and Operations

- Local development: install dependencies, migrate/seed database, run API and web dev servers.
- Production deployment out of scope for MVP beyond README notes; no multi-region or HA requirements in v1.

## Success Criteria

- All three roles can sign in and perform their core MVP actions without manual database edits.
- End-to-end flow works: admin defines org and catalog → manager assigns → employee records progress.
- Automated tests cover critical API behavior; CI can run tests on the project branch.
- UI presents deliberate styling (not browser defaults) on primary screens for each role.

## Out of Scope (v1)

- Native mobile apps
- Manager analytics dashboards
- Quizzes, assessments, and formal certifications
- HRIS/SSO integrations
- Email notifications
