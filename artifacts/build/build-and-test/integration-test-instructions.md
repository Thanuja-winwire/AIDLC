# Integration Test Instructions

## Purpose
Verify the React frontend and Spring Boot backend work together against PostgreSQL, exercising real reads and writes.

## Scenarios

### Scenario 1: Authentication (first flow)
- **Setup**: stack running (`docker compose up --build`).
- **Steps**: `POST /api/auth/login` with the seeded admin from `.env`; register a customer via `POST /api/auth/register`; log in as that customer.
- **Expected**: 200 with JWT; duplicate email returns 409 JSON; wrong password 401.

### Scenario 2: Product and warranty (read + write)
- As customer: `POST /api/products`, then `GET /api/products` and `GET /api/products/{id}`.
- **Expected**: warranty expiry computed from purchase date plus months; duplicate serial for same owner rejected.

### Scenario 3: Service request lifecycle (read + write)
- Customer creates request; admin assigns technician and schedules a future date; technician starts, adds part and note, completes.
- **Expected**: forward-only transitions; parts/notes locked after completion; `GET .../history` shows all entries.

### Scenario 4: Access control
- Customer B cannot read customer A's product or request (404); technician sees only assigned requests; non-admin gets 403 on `/api/users`.

### Scenario 5: Frontend-to-backend wiring
- Open http://localhost:5173, log in per role, walk through dashboard, product registration, request creation and request actions. Confirm no failed `/api` calls in the browser network tab.

## Setup
```bash
cd code && cp .env.example .env && docker compose up --build -d
export API_URL=http://localhost:8080
```

## Run
Automated backend integration tests: `cd code/backend && mvn test`. Manual/scripted scenarios above via curl or the browser.

## Cleanup
```bash
cd code && docker compose down -v
```
