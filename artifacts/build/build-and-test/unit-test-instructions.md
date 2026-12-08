# Unit Test Execution

Run in each branch folder (`code/aidlc`, `code/aidlc-test`).

## Backend (pytest)
```bash
cd <root>/backend
pip install -r requirements.txt
python -m pytest tests -v --cov=app --cov-report=term-missing   # add pytest-cov if absent
```
- `code/aidlc/backend/tests`: test_us1_auth, test_us2_place_order, test_us3_orders, test_us4_feedback, test_us8_users, test_us8_coverage, test_us9_dashboard
- `code/aidlc-test/backend/tests`: test_us5_order_management, test_us6_payments_assignments, test_us7_services, test_us10_deliveries
- Expected: 0 failures. Target coverage is 80% or higher on `app/`.

## Frontend (vitest + Testing Library, jsdom)
```bash
cd <root>/frontend
npm install
npm test            # vitest run
npx vitest run --coverage   # optional, needs @vitest/coverage-v8
```
- Tests live in `src/__tests__/` (plus `src/shell.test.jsx` in `code/aidlc`).
- Expected: 0 failures.

## If tests fail
1. Read the first failing assertion.
2. Fix the code, not the test, unless the test contradicts the story's acceptance criteria.
3. Re-run until green.
