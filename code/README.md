# Food Rescue Platform

A web platform connecting restaurants and grocery stores (donors), NGOs, and volunteers to rescue surplus food: listings, donation requests, pickup scheduling, delivery assignment, expiry tracking and donation history.

- **Backend**: FastAPI, SQLAlchemy 2, PostgreSQL, APScheduler (`code/backend`)
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, TanStack Query (`code/frontend`)
- **Roles**: Donor, NGO, Volunteer, Admin

## Run locally

1. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
2. Backend (port 8000):
   ```bash
   cd backend
   python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   uvicorn app.main:app --reload --port 8000
   ```
   Tables are created on startup and an admin is seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`.
3. Frontend (port 5173):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Vite proxies `/api/*` to `http://localhost:8000` (the `/api` prefix is stripped).

Open http://localhost:5173 and sign in as the seeded admin. Approve donor and NGO registrations under **Users**. Volunteers are active immediately.

## Tests

```bash
cd backend && pytest          # uses an in-memory SQLite database
cd frontend && npm test && npm run build
```

## Key behaviour

- Quantity is reserved when a donor approves a request, under a row lock. Cancelling or closing an approved request returns the quantity.
- One active request per NGO per listing.
- Volunteers claim open delivery tasks; exactly one concurrent claimant wins (409 for the rest).
- An in-process job runs every 5 minutes to expire listings, close open requests and notify the people affected.
- Notifications are polled every 30 seconds by the client.
