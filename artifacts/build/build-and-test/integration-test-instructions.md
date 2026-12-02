# Integration Test Instructions

## Purpose
There is one unit with two halves, the React frontend and the FastAPI backend. Integration tests check that they connect, and that real queries work against the data model. Backend API tests already run against the real app with an in-memory database.

## Setup
```bash
cd code/backend && cp .env.example .env
uvicorn app.main:app --port 8000 &
cd ../frontend && npm run dev &
```
Wait for `GET http://localhost:8000/health` to return 200.

## Scenarios (exercise real calls, not just health)

### 1. Login (first flow)
- `POST /api/auth/login` with the default admin credentials from `.env`.
- Expected: 200 and a JWT. `GET /api/auth/me` with the token returns the admin.

### 2. Users (read and write)
- Admin: `POST /api/users` to create a Sales Executive, then `GET /api/users`.
- Expected: the new user is listed. Login as the executive works.

### 3. Customers (read and write)
- As the executive: `POST /api/customers`, then `GET /api/customers`.
- Expected: the customer is listed. Admin sees it. A second executive does not (404 on direct fetch).

### 4. Leads and pipeline
- `GET /api/pipeline/stages` returns the 7 default stages.
- `POST /api/leads`, then move it with the stage-move endpoint, then `GET` the lead.
- Expected: stage history has entries. Moving to Won sets status won.

### 5. Conversion
- Convert a lead. Expected: a customer is created and the lead is marked converted.

### 6. Reminders and interactions
- `POST /api/reminders` with a past due date. `GET` the notification count.
- `POST /api/interactions` on the lead and read the timeline.
- Expected: overdue reminder counted. Interaction appears in the timeline.

### 7. Reports
- `GET /api/reports/performance` with a date range, then the CSV export.
- Expected: metrics return and the CSV has a header row.

### 8. Frontend to backend contract
- Through `http://localhost:5173`, load the login page and sign in. The `/api` proxy must reach port 8000.
- Compare each literal path used in `frontend/src/api/client.js` and the feature pages with the routes registered in the backend routers. Every path must have a matching route.

## Cleanup
Stop both processes. Delete the local SQLite file if a clean state is needed.
