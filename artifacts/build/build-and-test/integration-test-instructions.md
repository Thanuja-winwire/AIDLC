# Integration Test Instructions

## Purpose
Check that frontend-web and backend-api work together, and that the backend flows work end to end against a real database.

## Setup
```bash
cd code/backend && uvicorn app.main:app --port 8000   # seeds admin + rates
cd code/frontend && npm run dev                       # port 5173, proxies /api
```
`BASE=http://localhost:5173/api` goes through the proxy. `BASE=http://localhost:8000/api` goes directly to the backend.

## Scenario 1: Frontend → Backend wiring
- Open http://localhost:5173 and log in as `admin` / `admin12345`.
- **Expected**: dashboard loads, the sidebar shows the admin items, and there are no 404/CORS errors in the browser network tab.
- Every frontend call path (`/api/...`) must match a registered backend route. This was checked by reading the code, and Verify confirms it at runtime.

## Scenario 2: Core parking flow (API)
1. `POST /auth/login` (admin) → token.
2. `POST /areas`, then `POST /slots` (type car) in that area.
3. `POST /auth/register` (customer), then log in as the customer.
4. Customer: `POST /vehicles` (car), then `POST /reservations` for the slot with a start time in the future.
5. Attendant or admin: `POST /sessions/entry` for that vehicle. A reserved vehicle must use the reserved slot, and a different slot is rejected.
6. `POST /sessions/{id}/exit` → fee rounded up to the hour, minimum 1 hour, at the car rate.
7. `POST /payments` with the exact fee, and the session shows as paid. A wrong amount is rejected.
- **Expected**: each call returns 2xx, except the deliberate negative cases which return 4xx.

## Scenario 3: Violations and reports
- Staff: `POST /violations` (fine), then pay it with an exact-amount payment.
- Only admin can waive a violation (an attendant gets 403).
- `GET /reports/occupancy` reflects the occupied and free slots.

## Scenario 4: Role and ownership checks
- A customer sees only their own vehicles, reservations and sessions.
- A customer calling an admin route gets 403.
- Deleting an area, slot or vehicle that has history is blocked with 4xx.

## Cleanup
Stop both processes. Delete the SQLite file in `code/backend` to reset the data.
