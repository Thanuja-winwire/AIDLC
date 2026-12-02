# Unit Test Execution

## Run Unit Tests

### 1. Backend
```bash
cd code/backend
pytest --cov=app --cov-report=term-missing
```
Uses an in-memory SQLite database and fixtures from `tests/conftest.py` (admin, executive, auth headers). Test files cover auth/users, customers, leads, pipeline, reminders, interactions, reports (including CSV export), dashboard and access control.

### 2. Frontend
```bash
cd code/frontend
npm test
```
Covers the shared UI components and the query builder (`ui.test.jsx`).

### 3. Review Results
- **Expected**: all tests pass, 0 failures.
- **Coverage target**: 80%+ on backend services.
- **Reports**: terminal output (add `--cov-report=html` for `htmlcov/`).

### 4. Fix Failing Tests
1. Read the failing assertion in the output.
2. Fix the code (never weaken a test to make it pass).
3. Rerun until all pass.
