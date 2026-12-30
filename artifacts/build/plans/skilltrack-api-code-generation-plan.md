# Code Generation Plan: skilltrack-api

This plan is the single source of truth for generating the API. It is built first.

## Unit context

- **Stack**: Python 3.11+, FastAPI, SQLAlchemy, SQLite
- **Code location**: `code/api/`
- **Depends on**: nothing. `skilltrack-web` depends on this API.
- **Contract**: the endpoints, types and error format in `component-methods.md`
- **Rules**: BR-01 to BR-34 in `business-rules.md`
- **Entities**: User, Department, Skill, UserSkill, TrainingProgram, ProgramSkill, Assignment

## Implementation choices

- Passwords are hashed with bcrypt, and tokens are signed with PyJWT.
- Tables are created from the models. There is no migration tool in this release.
- Email format is checked by the API's own pattern, so the `.example` demo addresses are accepted.
- `JWT_SECRET` has no built-in value. The API will not start without it.

## Steps

- [ ] **Step 1: Foundation.** Project setup, configuration, database session, error format, models, password and token helpers, and their tests.
- [ ] **Step 2: Business logic and API.** Schemas, access guards, services, routes, application entry point, and API tests.
- [ ] **Step 3: Demo data and documentation.** Repeatable seed command, its test, setup instructions, and the unit summary (`artifacts/build/skilltrack-api/docs/summary.md`).

Installing, running and testing the code happen in Build and Test and in Verify.

## Story checklist

- [ ] US-01: Sign in to SkillTrack (FR-1)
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

39 files.

### Step 1

| File path | User stories |
|---|---|
| code/.gitignore | US-01: Sign in to SkillTrack (FR-1) |
| code/api/requirements.txt | US-01: Sign in to SkillTrack (FR-1) |
| code/api/.env.example | US-01: Sign in to SkillTrack (FR-1) |
| code/api/pytest.ini | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/__init__.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/config.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/database.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/errors.py | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/app/models.py | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/app/security.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/tests/__init__.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/tests/conftest.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/tests/test_models.py | US-01: Sign in to SkillTrack (FR-1) |

### Step 2

| File path | User stories |
|---|---|
| code/api/app/schemas.py | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/app/dependencies.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/services/__init__.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/services/auth.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/services/employees.py | US-10: Manage employees (FR-9) |
| code/api/app/services/departments.py | US-09: Manage departments (FR-10) |
| code/api/app/services/skills.py | US-11: Manage the skills catalog (FR-11) |
| code/api/app/services/profiles.py | US-02: Maintain my skills profile (FR-2); US-08: Review a team member's skills and progress (FR-8) |
| code/api/app/services/programs.py | US-03: Browse the training catalog (FR-3); US-12: Manage training programs (FR-12) |
| code/api/app/services/assignments.py | US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |
| code/api/app/services/team.py | US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |
| code/api/app/routes/__init__.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/routes/auth.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/app/routes/catalog.py | US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3) |
| code/api/app/routes/me.py | US-02: Maintain my skills profile (FR-2); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5) |
| code/api/app/routes/team.py | US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |
| code/api/app/routes/admin.py | US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/app/main.py | US-01: Sign in to SkillTrack (FR-1); US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5); US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8); US-09: Manage departments (FR-10); US-10: Manage employees (FR-9); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/tests/test_auth.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/tests/test_employees.py | US-10: Manage employees (FR-9) |
| code/api/tests/test_admin_catalog.py | US-09: Manage departments (FR-10); US-11: Manage the skills catalog (FR-11); US-12: Manage training programs (FR-12) |
| code/api/tests/test_me.py | US-02: Maintain my skills profile (FR-2); US-03: Browse the training catalog (FR-3); US-04: Update progress on assigned training (FR-4); US-05: See my development progress (FR-5) |
| code/api/tests/test_team.py | US-06: View my team (FR-6); US-07: Assign training to a team member (FR-7); US-08: Review a team member's skills and progress (FR-8) |

### Step 3

| File path | User stories |
|---|---|
| code/api/app/seed.py | US-01: Sign in to SkillTrack (FR-1) |
| code/api/tests/test_seed.py | US-01: Sign in to SkillTrack (FR-1) |
| code/README.md | US-01: Sign in to SkillTrack (FR-1) |
