# Code Generation Plan: skilltrack-web

This plan is the single source of truth for generating the web app. It is generated after the API.

## Unit context

- **Stack**: React, TypeScript, Vite, Tailwind CSS; tests with Vitest and Testing Library
- **Code location**: `code/web/`
- **Depends on**: `skilltrack-api`. Paths and types are taken from the generated API code.
- **Local wiring**: port 5173, with `/api` proxied to `http://localhost:8000`; `VITE_API_BASE_URL` for other setups

## Screen behaviour

No separate Functional Design documents exist for the web app. This section records its screen behaviour, based on the answers in the web design plan, the architecture and the user stories.

- **First screen after sign-in**: employees see Progress, managers see Team, administrators see Employees.
- **Navigation**: a sidebar showing only what the role allows. Every role has Skills, Catalog, My Training and Progress.
- **Forms**: managers and administrators use a dialog over the current list.
- **Style**: clean light theme, indigo accent, card and table layouts, usable on narrow screens.
- **States**: every list has loading, empty and error states.
- **Actions**: delete, deactivate and remove ask for confirmation. Successful changes show a short message.
- **Errors**: the API message is shown next to the form or action. An expired session returns to sign-in.
- **Validation**: required fields and lengths are checked in the form; the API stays the authority.
- **Session**: the token is kept for the browser tab only.

## Steps

- [x] **Step 1: Foundation and sign-in.** Project setup, API client, session, route guards, layout, shared UI components, sign-in page, and tests.
- [ ] **Step 2: Employee and manager screens.** Skills, catalog, training, progress, team list, member review, assignment dialog, and tests.
- [ ] **Step 3: Administrator screens and documentation.** Employees, departments, skills, programs, tests, web setup instructions, and the unit summary (`artifacts/build/skilltrack-web/docs/summary.md`).

Steps 2 and 3 add their routes to `App.tsx`, and step 3 adds the web section to the README.

Screens cannot be rendered during Code Generation, so their appearance will not be visually checked at this stage. It needs checking once the app runs, in Verify.

## Story checklist

- [x] US-01: Sign in to SkillTrack (FR-1)
- [ ] US-02: Maintain my skills profile (FR-2)
- [ ] US-03: Browse the training catalog (FR-3)
- [ ] US-04: Update progress on assigned training (FR-4)
- [ ] US-05: See my development progress (FR-5)
- [ ] US-06: View my team (FR-6)
- [ ] US-07: Assign training to a team member (FR-7)
- [ ] US-08: Review a team member's skills and progress (FR-8)
- [ ] US-09: Manage departments (FR-10)
- [ ] US-10: Manage employees (FR-9)
- [ ] US-11: Manage the skills catalog (FR-11)
- [ ] US-12: Manage training programs (FR-12)

## File to User Story Map

45 rows: 44 new files, plus the README created by the API plan.

### Step 1

| File path | User stories |
|---|---|
| code/web/package.json | US-01: Sign in to SkillTrack (FR-1) |
| code/web/tsconfig.json | US-01: Sign in to SkillTrack (FR-1) |
| code/web/vite.config.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/web/tailwind.config.js | US-01: Sign in to SkillTrack (FR-1) |
| code/web/postcss.config.js | US-01: Sign in to SkillTrack (FR-1) |
| code/web/index.html | US-01: Sign in to SkillTrack (FR-1) |
| code/web/.env.example | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/main.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/App.tsx | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/web/src/index.css | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/vite-env.d.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/test/setup.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/api/client.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/api/types.ts | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/web/src/api/endpoints.ts | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/web/src/auth/AuthContext.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/auth/RequireRole.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/layout/AppLayout.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/ui/Button.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/ui/Field.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/ui/Dialog.tsx | US-07: Assign training to a team member (FR-7); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/web/src/ui/Card.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/ui/Badge.tsx | US-04: Update progress on assigned training (FR-4); US-08: Review a team member's skills and progress (FR-8) |
| code/web/src/ui/States.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/pages/LoginPage.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/api/client.test.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/web/src/auth/auth.test.tsx | US-01: Sign in to SkillTrack (FR-1) |

### Step 2

| File path | User stories |
|---|---|
| code/web/src/pages/my/SkillsPage.tsx | US-02: Maintain my skills profile (FR-2) |
| code/web/src/pages/my/CatalogPage.tsx | US-03: Browse the training catalog (FR-3) |
| code/web/src/pages/my/TrainingPage.tsx | US-04: Update progress on assigned training (FR-4) |
| code/web/src/pages/my/ProgressPage.tsx | US-05: See my development progress (FR-5) |
| code/web/src/pages/my/my.test.tsx | US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5) |
| code/web/src/pages/team/TeamPage.tsx | US-06: View my team (FR-6) |
| code/web/src/pages/team/TeamMemberPage.tsx | US-08: Review a team member's skills and progress (FR-8) |
| code/web/src/pages/team/AssignDialog.tsx | US-07: Assign training to a team member (FR-7) |
| code/web/src/pages/team/team.test.tsx | US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |

### Step 3

| File path | User stories |
|---|---|
| code/web/src/pages/admin/EmployeesPage.tsx | US-10: Manage employees (FR-9) |
| code/web/src/pages/admin/EmployeeDialog.tsx | US-10: Manage employees (FR-9) |
| code/web/src/pages/admin/DepartmentsPage.tsx | US-09: Manage departments (FR-10) |
| code/web/src/pages/admin/SkillsPage.tsx | US-11: Manage the skills catalog (FR-11) |
| code/web/src/pages/admin/NameCatalog.tsx | US-09: Manage departments (FR-10); US-11: Manage the skills catalog (FR-11) |
| code/web/src/pages/admin/ProgramsPage.tsx | US-12: Manage training programs (FR-12) |
| code/web/src/pages/admin/ProgramDialog.tsx | US-12: Manage training programs (FR-12) |
| code/web/src/pages/admin/admin.test.tsx | US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/README.md | US-01: Sign in to SkillTrack (FR-1) |
