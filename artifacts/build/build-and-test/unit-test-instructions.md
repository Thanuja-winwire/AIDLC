# Unit Test Execution

## Backend
```bash
cd code/backend
pytest --cov=app --cov-report=term-missing --junitxml=test-results.xml
```
- Uses an in-memory SQLite database, so no PostgreSQL is needed.
- Test files: `test_auth.py`, `test_listings_requests.py`, `test_deliveries_expiry.py`.
- Covered: registration and login, quantity limits, last-quantity race, cancel returning quantity, claim races, full delivery flow, expiry job.
- **Expected**: 0 failures. Coverage target is 70% or more on `app/`.

## Frontend
```bash
cd code/frontend
npm test
npm run build
```
- **Expected**: all tests pass and the type-check and build exit 0.

## If Tests Fail
1. Read the failing assertion in the pytest or vitest output.
2. Fix the code or test, then rerun.
3. Note that SQLite does not honour `SELECT ... FOR UPDATE`. Locking behaviour is confirmed against PostgreSQL in the integration instructions.
