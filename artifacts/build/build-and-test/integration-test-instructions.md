# Integration Test Instructions

## Purpose
Confirm that the frontend, backend and PostgreSQL work together, and exercise real reads and writes for every entity. Health checks alone are not enough.

## Setup
```bash
cd code && docker compose up -d
cd backend && cp .env.example .env && uvicorn app.main:app --port 8000 &
cd ../frontend && npm run dev &
export API=http://localhost:5173/api   # through the Vite proxy
```

## Contract Check (literal paths)
For every path the frontend calls (see `frontend/src/api`), confirm the backend registers a route at that path after the `/api` prefix is stripped. Compare call sites to the route registrations one by one.

## Scenario 1: Authentication, first
1. `POST $API/auth/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Expect 200 and a token.
2. Register a donor, an NGO and a volunteer. The admin approves the donor and NGO. Log in as each. Expect 200.

## Scenario 2: Full donation flow (one read and one write per entity)
1. Donor creates a listing (write, Listing). Anyone lists listings (read).
2. NGO requests a quantity (write, DonationRequest). Donor approves with a pickup time. Listing quantity drops.
3. A delivery task is created and open (read, DeliveryTask). Volunteer claims it and updates status through to delivered.
4. NGO confirms receipt. The request becomes completed. Donation history shows the entry for donor and NGO (read, DonationHistory).
5. Notifications list returns entries for the affected users (read, Notification).
6. Admin dashboard returns counts (read).

## Scenario 3: Concurrency on PostgreSQL
- Fire two simultaneous claims on one open task. Expect one 200 and one 409.
- Two NGOs request the last quantity and the donor approves both. Expect one success and one error.

## Scenario 4: Cancel and expiry
- Cancel an approved request. The listing quantity is restored.
- Create a listing with a near-past expiry and wait for the job interval, or trigger it. The listing becomes expired and open requests are closed.

## Cleanup
```bash
cd code && docker compose down -v
```
