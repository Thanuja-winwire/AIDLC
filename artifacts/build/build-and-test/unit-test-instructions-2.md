# Unit Test Execution (Version 2)

## Run Unit Tests

### 1. Execute All Unit Tests
Run each from the repository root.
```bash
# API (temporary SQLite via tests/conftest.py)
(cd code/v2/api && JWT_SECRET=test-secret pytest --cov=app --cov-report=term-missing)

# Web (Vitest + Testing Library, jsdom)
(cd code/v2/web && npm test)
```

### 2. Review Test Results
- **Expected**: all tests pass, 0 failures, in both units.
- **API coverage areas**: models and unique constraints, passwords, tokens, settings, sign-in, role and active-status denials, manager scope, profiles, catalog, assignments and status changes, administrator CRUD and in-use rules, seed command and its repeatability.
- **Added for version 2 (API)**: job role models and delete guards, job role management, job role on employees, gap calculation and gap endpoints (`test_job_roles.py`, `test_skill_gaps.py`), upgrade of a version 1 database (`test_upgrade.py`), demo job roles.
- **Web coverage areas**: auth and route guards, employee screens, manager screens, administrator screens, API error messages, empty states, confirm-before-remove/deactivate.
- **Added for version 2 (web)**: job role screens and employee job role (`admin.test.tsx`), Job roles menu link (`auth.test.tsx`), one person's gap report (`gaps.test.tsx`), Team and Organisation overviews and assigning from a gap (`overview.test.tsx`).
- **Not covered (web)**: the "Skill gaps" menu link and the route guards on the Team and Organisation gap pages.
- **Coverage target**: 80% or more on API `app/`. Web coverage is not gated.
- **Reports**: terminal output (API coverage may also use `--cov-report=html` into `htmlcov/`).

### 3. Fix Failing Tests
1. Read the failing test output.
2. Decide whether the code or the test is wrong against the approved business rules.
3. Fix it and rerun until all pass.
