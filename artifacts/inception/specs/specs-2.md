# Requirements Document — SkillTrack (Version 2)

## Intent Analysis

- **User Request (version 1)**: Build SkillTrack, an employee skill management system with Employee, Manager, and Administrator roles; skills profiles, training programs, assignments, progress tracking, and admin management of employees, programs, and departments.
- **Change (version 2)**: Add a skill gap analysis dashboard that compares employee skills with the requirements of their assigned job roles. Keep everything else as is.
- **Request Type**: Enhancement to the existing version 1 application
- **Scope Estimate**: One new feature across the Python API and the web app
- **Complexity Estimate**: Moderate domain, Simple workflow depth
- **Workflow Type**: Simple
- **Target Completion**: <20 minutes

## Terminology

- **Access role**: Employee, Manager, or Administrator. It controls what a user can do.
- **Job role**: The employee's job position, with required skills. It gives no permissions.

## Clarifying Decisions

| Topic | Decision |
|-------|----------|
| Delivery channel | Web application (browser) |
| Technology | Python API with a separate web frontend |
| First release scope (version 1) | Core MVP, without dashboards, quizzes, or certifications |
| Version 2 scope | Adds the skill gap dashboard; quizzes and certifications stay excluded |
| Job role ownership | Administrators define job roles and requirements, and assign job roles to employees |
| Job roles per employee | One at most |
| Gap visibility | Own (every user), direct reports (managers), everyone (administrators) |
| Dashboard content | Required and current level per skill with gaps highlighted, plus a summary for managers and administrators |
| Training connection | Suggest active programs linked to each gap; managers can assign them to direct reports |

## Functional Requirements

### Authentication and roles

- Users sign in with email and password (demo-ready seeded accounts acceptable for MVP).
- Role-based access control with exactly three access roles: **Employee**, **Manager**, **Administrator**.
- Each user sees only actions and data allowed for their access role.

### Employee

- View and maintain a personal **skills profile** (skills, proficiency or status per skill).
- Browse available **training programs** in the catalog.
- View **assigned training** and mark or record **progress** (e.g. not started, in progress, completed).
- See a simple **development progress** summary (assignments and completion status).
- *(New)* View their **own skill gaps** against their job role.

### Manager

- View **direct reports** or team members they manage (assignment of reports may be admin-defined).
- **Assign training programs** to employees on their team.
- **Review employee skills** and training progress for their team.
- *(New)* View **skill gaps for direct reports**, with a team summary.
- *(New)* **Assign a suggested program** to a direct report from the dashboard.

### Administrator

- **Manage employees** (create, update, deactivate; assign department and manager where applicable).
- **Manage departments** (CRUD).
- **Manage training programs** (CRUD: title, description, linked skills optional).
- **Manage skills catalog** (CRUD skill definitions used in profiles).
- *(New)* **Manage job roles** (CRUD) and their required skills.
- *(New)* **Assign, change, or remove** an employee's job role.
- *(New)* View **skill gaps for everyone**, with an organisation-wide summary.

### Skill gap analysis (new)

**Job roles**

- A job role has a name that is unique ignoring case, and a list of required skills from the skills catalog.
- Each required skill appears once per job role, with a minimum level from Beginner to Expert.
- A user has at most one job role. Having none is allowed.

**Gap calculation**

- For each required skill, compare the minimum level with the level recorded in the person's skills profile.
- A skill is **met** when the current level is at or above the minimum, and a **gap** otherwise.
- A required skill missing from the profile is a gap, shown as not recorded.
- Skills the job role does not require are ignored.
- Results reflect current data: changes to profiles, requirements, or job role assignments show the next time the dashboard is loaded.
- Completing training does not change skill levels (as in version 1), so a gap closes only when the profile or the requirement changes.

**Dashboard**

- Each person's view shows every required skill with required level, current level, and the gap highlighted.
- The manager and administrator summary shows how many people meet all their requirements, and which skills are most often short.
- The summary covers only active users within the viewer's scope. People with no job role, or a job role with no required skills, are not counted as meeting requirements and are identified separately.
- Empty states explain when there is no job role, no required skills, or no direct reports.

**Training suggestions**

- Each gap lists the active training programs linked to that skill, or states that none is available.
- Managers can assign a suggested program to an active direct report. Existing assignment rules apply, including one assignment per employee and program.
- Programs already assigned to the person are shown with their status instead of an assign action.
- Employees and administrators see suggestions but cannot assign from the dashboard, unless the administrator action is already allowed by version 1 rules (administrators have no team features).

### Cross-cutting

- Managers only assign programs that exist in the catalog; employees only complete assigned items.
- Admin changes to org structure (department, manager) affect what managers can see and assign, including on the dashboard.
- *(New)* A skill or job role that is in use must not be deleted in a way that silently removes requirements or assignments.

## Non-Functional Requirements

- **Usability**: Polished, responsive web UI suitable for desktop; clear navigation by access role. Gaps must be distinguishable by text or icon, not colour alone.
- **Security**: Passwords stored hashed; authenticated API; authorization enforced on every sensitive operation, including who can see whose gaps.
- **Maintainability**: Clear separation between API and web client; typed frontend where practical.
- **Deployability**: Runnable locally with documented setup; SQLite or file DB acceptable for MVP dev.
- **Performance**: Comfortable for small org demos (tens to low hundreds of users), sub-second typical page loads on local/dev, including the dashboard.
- **Data continuity (new)**: An existing version 1 database keeps its data when upgraded to version 2.

## User Scenarios

1. **Employee completes assigned training**: Employee logs in → opens My Training → updates progress on an assignment → sees updated summary.
2. **Manager assigns program**: Manager logs in → selects team member → assigns catalog program → employee sees new assignment.
3. **Admin onboards employee**: Admin creates department → creates employee → sets manager → employee and manager dashboards reflect relationship.
4. **Admin publishes program**: Admin creates training program → manager assigns it → employee progresses through it.
5. **Admin sets up a job role (new)**: Admin creates a job role → adds required skills and levels → assigns it to employees.
6. **Manager closes a gap (new)**: Manager opens the dashboard → reviews the team summary → opens a report's gaps → assigns a suggested program.
7. **Employee checks gaps (new)**: Employee opens the dashboard → sees required and current levels → views suggested programs → updates their profile when a skill improves.

## Technical Stack

| Layer | Choice | Notes |
|-------|--------|--------|
| API | Python 3.11+, **FastAPI** | REST JSON API, OpenAPI-friendly |
| Persistence | **SQLAlchemy** + SQLite (dev) | Adds job roles, their required skills, and the employee's job role |
| Auth | JWT bearer tokens | Unchanged |
| Web app | **React** + **TypeScript** + **Vite** | SPA calling API |
| Styling | **Tailwind CSS** | Meets product-quality UI baseline |
| Local wiring | Vite dev proxy to API | Default ports documented for one-command dev experience |

## Deployment and Operations

- Local development: install dependencies, migrate/seed database, run API and web dev servers.
- The demo seed adds sample job roles and requirements so the dashboard shows both met skills and gaps.
- Production deployment out of scope for MVP beyond README notes; no multi-region or HA requirements.

## Success Criteria

- All three access roles can sign in and perform their core MVP actions without manual database edits.
- End-to-end flow works: admin defines org and catalog → manager assigns → employee records progress.
- *(New)* End-to-end flow works: admin defines a job role and assigns it → dashboard shows the correct gaps → manager assigns a suggested program.
- *(New)* Users cannot see gaps outside their permitted scope.
- Automated tests cover critical API behavior; CI can run tests on the project branch.
- UI presents deliberate styling (not browser defaults) on primary screens for each access role.
- Version 1 features keep working as before.

## Out of Scope

- Native mobile apps
- Analytics dashboards other than the skill gap dashboard
- Charts, and filtering by department or job role
- Several job roles per employee
- Managers assigning job roles
- Manager-verified skill levels (the comparison uses self-recorded levels)
- Gap history or trends
- Quizzes, assessments, and formal certifications
- HRIS/SSO integrations
- Email notifications
