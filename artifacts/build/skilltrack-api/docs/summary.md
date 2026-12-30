# skilltrack-api: Code Summary

**Location**: `code/api/` (Python 3.11+, FastAPI, SQLAlchemy, SQLite)

## Structure

- `app/config.py`, `database.py`, `errors.py`, `security.py`: settings, DB session, one error format, bcrypt and JWT helpers
- `app/models.py`: User, Department, Skill, UserSkill, TrainingProgram, Assignment (case-insensitive unique names, one assignment per employee and program)
- `app/schemas.py`, `dependencies.py`: request/response types and role/active-status guards
- `app/services/`: business rules (auth, employees, departments, skills, profiles, programs, assignments, team)
- `app/routes/`: `/api/auth`, catalog, `/api/me`, `/api/team`, `/api/admin`, plus `/api/health`
- `app/seed.py`: repeatable demo data (3 accounts, departments, skills, programs, one assignment)
- `tests/`: models, auth, employees, admin catalog, me, team, seed

## Stories covered

US-01 to US-12 (all).

## Status

Written but not installed, compiled or run. Installation, type checking, tests and the
primary-flow exercise (login, then a read and a write per entity) happen in Build and Test
and Verify.
