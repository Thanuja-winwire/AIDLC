# Unit Test Instructions

## Backend
- From `code/backend`: `pytest -q --cov=app --cov-report=term-missing`
- Covers fee calculation, security (hashing, JWT, lockout), and the parking flow.
- Expected: all tests pass. Fix failures in code, not in the tests.

## Frontend
- `npm run build` serves as the type and compile check.
