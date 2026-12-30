# Unit Test Execution

## Run Unit Tests

### 1. Execute All Unit Tests
```bash
# API (in-memory/temporary SQLite via tests/conftest.py)
cd code/api && JWT_SECRET=test-secret pytest --cov=app --cov-report=term-missing

# Web (Vitest + Testing Library, jsdom)
cd code/web && npm test
```

### 2. Review Test Results
- **Expected**: all tests pass, 0 failures, in both units.
- **API coverage areas**: models and unique constraints, passwords, tokens, settings, sign-in, role and active-status denials, manager scope, profiles, catalog, assignments and status changes, administrator CRUD and in-use rules, seed command and its repeatability.
- **Web coverage areas**: auth and route guards, employee screens, manager screens, administrator screens, API error messages, empty states, confirm-before-remove/deactivate.
- **Coverage target**: 80% or more on API `app/`. Web coverage is not gated.
- **Reports**: terminal output (API coverage may also use `--cov-report=html` into `htmlcov/`).

### 3. Fix Failing Tests
1. Read the failing test output.
2. Decide whether the code or the test is wrong against the approved business rules.
3. Fix it and rerun until all pass.
