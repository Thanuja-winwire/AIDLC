# Code Generation Plan: skilltrack-api (Version 2)

This plan is the single source of truth for generating the API. It is built before the web app.

## Unit context

- **Stack**: Python 3.11+, FastAPI, SQLAlchemy, SQLite (no new dependencies)
- **Code location**: `code/v2/api/`, which starts as a copy of version 1. Version 1 code is not changed.
- **Depends on**: nothing. `skilltrack-web` depends on this API.
- **Contract**: the endpoints, types and error format in `component-methods-2.md`
- **Rules**: BR-01 to BR-46 in `business-rules-2.md`
- **Entities**: User, Department, Skill, UserSkill, TrainingProgram, ProgramSkill, Assignment, and new in version 2 JobRole, JobRoleSkill, UserJobRole

## Implementation choices

- Passwords are hashed with bcrypt, and tokens are signed with PyJWT.
- Tables are created from the models at start-up. Version 2 only adds tables, so a version 1 database needs no migration tool.
- Email format is checked by the API's own pattern, so the `.example` demo addresses are accepted.
- `JWT_SECRET` has no built-in value. The API will not start without it.
- Gaps are calculated by one service, in batches rather than one query per person, and are never stored.

## Version 1 steps (complete)

- Foundation, business logic and API, demo data and documentation.

## Version 2 steps

- [x] **Step 1: Job role data.** The three new models, the job role on a user, the duplicate-name error for job roles, and tests, including an upgrade of a version 1 database that keeps its data.
- [x] **Step 2: Business logic and API.** Job role management, job role on employees, the skill in-use guard, gap calculation and summaries, the nine new endpoints, and their tests.
- [x] **Step 3: Demo data and documentation.** Sample job roles in the seed, its tests, upgrade instructions in the setup README, and the unit summary (`artifacts/build/skilltrack-api/docs/summary-2.md`).

Installing, running and testing the code happen in Build and Test and in Verify.

## Story checklist

Built in version 1:

- [x] US-01: Sign in to SkillTrack (FR-1)
- [x] US-02: Maintain my skills profile (FR-2)
- [x] US-03: Browse the training catalog (FR-3)
- [x] US-04: Update progress on assigned training (FR-4)
- [x] US-05: See my development progress (FR-5)
- [x] US-06: View my team (FR-6)
- [x] US-07: Assign training to a team member (FR-7)
- [x] US-08: Review a team member's skills and progress (FR-8)
- [x] US-09: Manage departments (FR-10)
- [x] US-10: Manage employees (FR-9) (gains the job role in version 2)
- [x] US-11: Manage the skills catalog (FR-11) (gains the job role guard in version 2)
- [x] US-12: Manage training programs (FR-12)

New in version 2:

- [x] US-13: View my skill gaps (FR-13)
- [x] US-14: Review my team's skill gaps (FR-14)
- [x] US-15: Assign a suggested program (FR-15)
- [x] US-16: Manage job roles and requirements (FR-16)
- [x] US-17: Assign job roles to employees (FR-17)
- [x] US-18: Review skill gaps across the organisation (FR-18)

US-15 uses the existing assignment endpoint. The new work for it is the assignment status shown with each suggested program.

## File to User Story Map

45 files: 6 new, 14 changed and 25 unchanged. For new and changed files, the stories listed are those the version 2 work serves.

### New in version 2

| File path | User stories |
|---|---|
| code/v2/api/tests/test_upgrade.py | US-16; US-17 |
| code/v2/api/app/services/job_roles.py | US-16 |
| code/v2/api/app/services/skill_gaps.py | US-13; US-14; US-15; US-18 |
| code/v2/api/app/routes/skill_gaps.py | US-13; US-14; US-18 |
| code/v2/api/tests/test_job_roles.py | US-16 |
| code/v2/api/tests/test_skill_gaps.py | US-13; US-14; US-15; US-18 |

### Changed in version 2

| File path | User stories |
|---|---|
| code/v2/api/app/models.py | US-16; US-17 |
| code/v2/api/app/errors.py | US-16 |
| code/v2/api/tests/test_models.py | US-16; US-17 |
| code/v2/api/app/schemas.py | US-13; US-14; US-16; US-17; US-18 |
| code/v2/api/app/services/employees.py | US-10; US-17 |
| code/v2/api/app/services/skills.py | US-11 |
| code/v2/api/app/routes/admin.py | US-16 |
| code/v2/api/app/main.py | US-13; US-14; US-18 |
| code/v2/api/tests/conftest.py | US-13; US-16; US-17 |
| code/v2/api/tests/test_employees.py | US-10; US-17 |
| code/v2/api/tests/test_admin_catalog.py | US-11 |
| code/v2/api/app/seed.py | US-13; US-16; US-17 |
| code/v2/api/tests/test_seed.py | US-13; US-16; US-17 |
| code/v2/README.md | US-01; US-16 |

### Unchanged from version 1

All other files under `code/v2/` (25 files: `.gitignore`, `api/requirements.txt`, `api/.env.example`, `api/pytest.ini`, `app/__init__.py`, `config.py`, `database.py`, `security.py`, `dependencies.py`, `services/__init__.py`, `auth.py`, `departments.py`, `profiles.py`, `programs.py`, `assignments.py`, `team.py`, `routes/__init__.py`, `auth.py`, `catalog.py`, `me.py`, `team.py`, `tests/__init__.py`, `test_auth.py`, `test_me.py`, `test_team.py`) keep their version 1 stories (US-01 to US-12) and are not rewritten.
