# Unit Test Execution

## Backend
```bash
cd code/backend && pytest --cov=app --cov-report=term-missing
```
- Expected: all tests pass across the auth, admin, projects/proposals, contracts/milestones/deliverables, and messages/payments suites
- Target coverage: 70%+ on `app/services`
- Reports: terminal output (add `--cov-report=html` for `htmlcov/`)

## Frontend
```bash
cd code/frontend && npm test
```
- Expected: 0 failures

## If tests fail
1. Read the failing test output
2. Fix the code (not the assertion, unless the rule changed)
3. Rerun until green
