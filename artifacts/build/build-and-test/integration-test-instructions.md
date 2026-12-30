# Integration Test Instructions

## Purpose
Check that the web app and API work together locally. API unit tests already exercise routes against a real SQLite database; web tests mock the API, so the cross-unit contract is only proven by these steps.

## Test Scenarios

### Scenario 1: Contract check, web call paths against API routes
- **Setup**: none (static check).
- **Steps**: list every path in the web API client (`code/web/src/api`) and confirm a route is registered at exactly that path and method in `code/api/app/routes` (all under `/api`). Confirm request and response field names match `schemas.py`.
- **Expected**: every web call maps to a registered route; no field-name mismatch.

### Scenario 2: Sign in as each role (first real flow)
- **Steps**: start both units (see build instructions). Call `POST /api/auth/login` with each demo account and password `SkillTrack123!`.
- **Expected**: 200 with a token for admin, manager and employee. Using the token on the current-user endpoint returns the correct role.

### Scenario 3: One real read and write per entity
With tokens from Scenario 2:
- **Admin**: create a department, skill, program and employee (writes); list each (reads). Duplicate names return the standard error body.
- **Employee**: add a skill to the profile, change its level, list it; list the catalog; list own assignments and change a status.
- **Manager**: list the team; assign a program to a direct report; view the report's skills and progress. A non-report returns a denial.
- **Denials**: employee calling an admin endpoint gets 403; a deactivated user's token is rejected.

### Scenario 4: Browser flow
- Open `http://localhost:5173`. Sign in as admin, create a program; sign in as manager, assign it to the demo employee; sign in as employee, find it in My Training and mark it In progress then Completed. Confirm Progress updates.
- Confirm no CORS or network errors in the browser console and that a refresh keeps the session.

## Setup Integration Test Environment
```bash
cd code/api && python -m app.seed && uvicorn app.main:create_app --factory --port 8000
cd code/web && npm run dev
```
Seed is repeatable. For a clean run delete the SQLite file named in `DATABASE_URL` and reseed.

## Run Integration Tests
```bash
# Scripted API flow (curl or httpx) against http://localhost:8000/api, per Scenarios 2 and 3
curl -s -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@skilltrack.example","password":"SkillTrack123!"}'
```
- **Logs**: uvicorn terminal output and the browser console.

## Cleanup
Stop both processes; remove the local SQLite file if a clean state is wanted.
