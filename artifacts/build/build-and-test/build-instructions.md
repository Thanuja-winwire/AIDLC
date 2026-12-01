# Build Instructions

## Prerequisites
- Python 3.11+, Node 18+, npm

## Backend (`code/backend`)
1. `python -m venv .venv && source .venv/bin/activate`
2. `pip install -r requirements.txt`
3. `cp .env.example .env` and set `SECRET_KEY` and the admin seed credentials.
4. Seed the database with the seed script (see README).
5. Start: `uvicorn app.main:app --port 8000`
6. Compile gate: `python -m compileall app`

## Frontend (`code/frontend`)
1. `npm install`
2. Type/build gate: `npm run build` (must exit clean)
3. Dev server: `npm run dev` (Vite proxies `/api` to `http://localhost:8000`)

## Running both together
Start backend on port 8000, then frontend. Confirm `http://localhost:5173` loads and a login call reaches `/api/auth/login` through the proxy.

## Primary-flow smoke check (executed in Verify)
1. Log in as the seeded Admin (real call, not just `/health`).
2. Create a parking area and a slot, then read both back.
3. Register a vehicle, create a reservation, and read them back.
4. Record entry then exit for a vehicle and confirm a fee is computed.
5. Create a violation and fetch the occupancy report.
