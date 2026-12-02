# Unit Test Execution

## Backend (pytest)
```bash
cd code/backend
pytest -v --cov=app --cov-report=term-missing
```
- Test files: auth, inventory and vehicles, reservations, entry/exit/fees/payments, violations and reports (plus `conftest.py`).
- **Expected**: all tests pass, 0 failures. Target coverage is 70% or higher on `app/services`.
- Tests use an isolated SQLite database set up in `conftest.py`.

## Frontend (vitest)
```bash
cd code/frontend
npm test
```
- **Expected**: the formatting helper tests pass.

## Reviewing Results
- Backend: terminal output; add `--cov-report=html` to write `htmlcov/`.
- Frontend: terminal output.

## Fixing Failures
1. Read the failing assertion and traceback.
2. Fix the code, or the test if the business rule was misread.
3. Rerun until green.
