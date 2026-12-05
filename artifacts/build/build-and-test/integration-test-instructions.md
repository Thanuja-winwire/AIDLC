# Integration Test Instructions

## Purpose
Single unit, two halves (React + FastAPI). Exercise real flows against a running backend; health checks alone are not enough.

## Setup
```bash
cd code/backend && uvicorn app.main:app --port 8000
cd code/frontend && npm run dev
```
Base URL for API calls: `http://localhost:5173/api` (via proxy) or `http://localhost:8000/api`.

## Scenario 1: Auth (first)
1. Register a Client, a Freelancer (POST `/api/auth/register`)
2. Login each (POST `/api/auth/login`) and the seeded Admin; expect a token and role
3. GET current user with the token

## Scenario 2: Core lifecycle (one read and one write per entity)
1. Client creates project with requirements, publishes it
2. Freelancer lists published projects, submits a proposal
3. Client accepts the proposal: contract created, other proposals rejected, project in progress
4. Client creates milestone; Freelancer submits a deliverable; Client accepts it (milestone completes)
5. Both parties post and list messages on the contract; a non-party gets 404
6. Client records a payment; amounts over the milestone/contract limit are rejected
7. Client completes the contract only when rules allow; cancel path also checked

## Scenario 3: Admin
List users, suspend a user (login then fails), GET `/api/admin/overview`.

## Scenario 4: Frontend-backend contract
Compare every literal path the frontend calls (`code/frontend/src/api` and pages) with registered backend routes; each must exist at that exact path.

## Expected
All steps succeed with the documented status codes and `{detail, code}` error envelope on failures.

## Cleanup
Stop both servers; delete the SQLite database file.
