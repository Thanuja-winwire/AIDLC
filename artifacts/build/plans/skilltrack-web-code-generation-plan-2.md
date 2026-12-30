# Code Generation Plan: skilltrack-web (Version 2)

This plan is the single source of truth for generating the web app. It is generated after the API.

## Unit context

- **Stack**: React, TypeScript, Vite, Tailwind CSS; tests with Vitest and Testing Library (no new dependencies)
- **Code location**: `code/v2/web/`, which starts as a copy of version 1. Version 1 code is not changed.
- **Depends on**: `skilltrack-api` version 2. Paths and types are taken from the generated API code.
- **Local wiring**: port 5173, with `/api` proxied to `http://localhost:8000`; `VITE_API_BASE_URL` for other setups
- **Screen behaviour**: `frontend-components-2.md` and the rules WR-01 to WR-22 in `business-rules-2.md`
- **Design**: no Figma design. The existing light theme, indigo accent, sidebar, cards and tables continue.

## Version 1 steps (complete)

- Foundation and sign-in, employee and manager screens, administrator screens and documentation.

## Version 2 steps

- [ ] **Step 1: Job roles.** API types and functions for job roles, the Job roles page and dialog, the job role in the employee form and list, the menu link and route, and tests.
- [ ] **Step 2: My skill gaps.** API types and functions for gaps, the "Skill gaps" menu item and view tabs, the My gaps page, the shared person report, and tests.
- [ ] **Step 3: Team and organisation gaps, and documentation.** The overview and person pages for managers and administrators, assigning a suggested program, routes, tests, and the unit summary (`artifacts/build/skilltrack-web/docs/summary-2.md`).

The setup README is updated by the API plan.

Screens cannot be rendered during Code Generation, so their appearance will not be visually checked at this stage. Version 1 screens have not been visually checked either.

## Story checklist

Built in version 1:

- [x] US-01: Sign in to SkillTrack (FR-1) (the menu gains new links in version 2)
- [x] US-02: Maintain my skills profile (FR-2)
- [x] US-03: Browse the training catalog (FR-3)
- [x] US-04: Update progress on assigned training (FR-4)
- [x] US-05: See my development progress (FR-5)
- [x] US-06: View my team (FR-6)
- [x] US-07: Assign training to a team member (FR-7)
- [x] US-08: Review a team member's skills and progress (FR-8)
- [x] US-09: Manage departments (FR-10)
- [x] US-10: Manage employees (FR-9) (gains the job role in version 2)
- [x] US-11: Manage the skills catalog (FR-11) (no screen change)
- [x] US-12: Manage training programs (FR-12)

New in version 2:

- [ ] US-13: View my skill gaps (FR-13)
- [ ] US-14: Review my team's skill gaps (FR-14)
- [ ] US-15: Assign a suggested program (FR-15)
- [ ] US-16: Manage job roles and requirements (FR-16)
- [ ] US-17: Assign job roles to employees (FR-17)
- [ ] US-18: Review skill gaps across the organisation (FR-18)

## File to User Story Map

56 files: 11 new, 8 changed and 37 unchanged. For new and changed files, the stories listed are those the version 2 work serves.

### New in version 2

| File path | User stories |
|---|---|
| code/v2/web/src/pages/admin/JobRolesPage.tsx | US-16: Manage job roles and requirements (FR-16) |
| code/v2/web/src/pages/admin/JobRoleDialog.tsx | US-16: Manage job roles and requirements (FR-16) |
| code/v2/web/src/pages/gaps/SkillGapsLayout.tsx | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/pages/gaps/MyGapsPage.tsx | US-13: View my skill gaps (FR-13) |
| code/v2/web/src/pages/gaps/GapReportView.tsx | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-15: Assign a suggested program (FR-15); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/pages/gaps/GapOverviewView.tsx | US-14: Review my team's skill gaps (FR-14); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/pages/gaps/TeamGapsPage.tsx | US-14: Review my team's skill gaps (FR-14) |
| code/v2/web/src/pages/gaps/TeamMemberGapsPage.tsx | US-14: Review my team's skill gaps (FR-14); US-15: Assign a suggested program (FR-15) |
| code/v2/web/src/pages/gaps/OrganisationGapsPage.tsx | US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/pages/gaps/OrganisationMemberGapsPage.tsx | US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/pages/gaps/gaps.test.tsx | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-15: Assign a suggested program (FR-15); US-18: Review skill gaps across the organisation (FR-18) |

### Changed in version 2

| File path | User stories |
|---|---|
| code/v2/web/src/api/types.ts | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-16: Manage job roles and requirements (FR-16); US-17: Assign job roles to employees (FR-17); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/api/endpoints.ts | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-16: Manage job roles and requirements (FR-16); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/App.tsx | US-13: View my skill gaps (FR-13); US-14: Review my team's skill gaps (FR-14); US-16: Manage job roles and requirements (FR-16); US-18: Review skill gaps across the organisation (FR-18) |
| code/v2/web/src/layout/AppLayout.tsx | US-01: Sign in to SkillTrack (FR-1); US-13: View my skill gaps (FR-13); US-16: Manage job roles and requirements (FR-16) |
| code/v2/web/src/pages/admin/EmployeeDialog.tsx | US-10: Manage employees (FR-9); US-17: Assign job roles to employees (FR-17) |
| code/v2/web/src/pages/admin/EmployeesPage.tsx | US-10: Manage employees (FR-9); US-17: Assign job roles to employees (FR-17) |
| code/v2/web/src/pages/admin/admin.test.tsx | US-10: Manage employees (FR-9); US-16: Manage job roles and requirements (FR-16); US-17: Assign job roles to employees (FR-17) |
| code/v2/web/src/auth/auth.test.tsx | US-01: Sign in to SkillTrack (FR-1) |

### Unchanged from version 1

| File path | User stories |
|---|---|
| code/v2/web/package.json | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/tsconfig.json | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/vite.config.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/tailwind.config.js | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/postcss.config.js | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/index.html | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/.env.example | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/main.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/index.css | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/vite-env.d.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/test/setup.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/api/client.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/api/client.test.ts | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/auth/AuthContext.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/auth/RequireRole.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/ui/Button.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/ui/Field.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/ui/Dialog.tsx | US-07: Assign training to a team member (FR-7); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/v2/web/src/ui/Card.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/ui/Badge.tsx | US-04: Update progress on assigned training (FR-4); US-08: Review a team member's skills and progress (FR-8) |
| code/v2/web/src/ui/States.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/pages/LoginPage.tsx | US-01: Sign in to SkillTrack (FR-1) |
| code/v2/web/src/pages/my/SkillsPage.tsx | US-02: Maintain my skills profile (FR-2) |
| code/v2/web/src/pages/my/CatalogPage.tsx | US-03: Browse the training catalog (FR-3) |
| code/v2/web/src/pages/my/TrainingPage.tsx | US-04: Update progress on assigned training (FR-4) |
| code/v2/web/src/pages/my/ProgressPage.tsx | US-05: See my development progress (FR-5) |
| code/v2/web/src/pages/my/my.test.tsx | US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5) |
| code/v2/web/src/pages/team/TeamPage.tsx | US-06: View my team (FR-6) |
| code/v2/web/src/pages/team/TeamMemberPage.tsx | US-08: Review a team member's skills and progress (FR-8) |
| code/v2/web/src/pages/team/AssignDialog.tsx | US-07: Assign training to a team member (FR-7) |
| code/v2/web/src/pages/team/team.test.tsx | US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |
| code/v2/web/src/pages/admin/DepartmentsPage.tsx | US-09: Manage departments (FR-10) |
| code/v2/web/src/pages/admin/SkillsPage.tsx | US-11: Manage the skills catalog (FR-11) |
| code/v2/web/src/pages/admin/NameCatalog.tsx | US-09: Manage departments (FR-10); US-11: Manage the skills catalog (FR-11) |
| code/v2/web/src/pages/admin/ProgramsPage.tsx | US-12: Manage training programs (FR-12) |
| code/v2/web/src/pages/admin/ProgramDialog.tsx | US-12: Manage training programs (FR-12) |
| code/v2/README.md | US-01: Sign in to SkillTrack (FR-1) |
