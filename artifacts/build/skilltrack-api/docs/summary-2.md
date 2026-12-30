# skilltrack-api: Code Summary (Version 2)

**Location**: `code/v2/api/` (Python 3.11+, FastAPI, SQLAlchemy, SQLite). No new dependencies.
Version 1 code in `code/api/` is unchanged.

## Structure

- `app/config.py`, `database.py`, `errors.py`, `security.py`: settings, DB session, one error format, bcrypt and JWT helpers
- `app/models.py`: User, Department, Skill, UserSkill, TrainingProgram, Assignment, and new JobRole, JobRoleSkill, UserJobRole (case-insensitive unique names, one assignment per employee and program, one job role per user)
- `app/schemas.py`, `dependencies.py`: request/response types and role/active-status guards
- `app/services/`: business rules (auth, employees, departments, skills, profiles, programs, assignments, team, job roles, skill gaps)
- `app/routes/`: `/api/auth`, catalog, `/api/me`, `/api/team`, `/api/skill-gaps`, `/api/admin`, plus `/api/health`
- `app/seed.py`: repeatable demo data (3 accounts, departments, skills, programs, one assignment, 2 job roles)
- `tests/`: models, upgrade, auth, employees, admin catalog, me, team, job roles, skill gaps, seed

## Added in version 2

| Area | Change |
|---|---|
| Job roles | Four administrator endpoints to list, add, change and delete job roles and their required skills |
| Skill gaps | Five endpoints: my gaps, team overview and member, organisation overview and member |
| Employees | An administrator can set or clear a job role; user responses include it |
| Skills | A skill required by a job role cannot be deleted |
| Demo data | Sample job roles; the sample skill and assignment are added only with a new demo employee |

## Upgrading a version 1 database

The three new tables are created at start-up and existing tables are not changed. The
default database lives in the API folder, so it has to be copied into `code/v2/api/`.
Steps are in `code/v2/README.md`.

## Stories covered

US-01 to US-18 (all, API side).

## Status

Written but not installed, compiled or run. For Verify to check:

- Type checking and the full test suite
- Sign-in, then a read and a write per entity, including job roles
- A gap read from each view, with access denied for the wrong access role
- Start-up against a copy of a version 1 database
