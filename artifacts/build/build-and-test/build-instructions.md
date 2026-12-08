# Build Instructions

The application is a Laundry Management system (FastAPI + SQLite backend, React/Vite/Tailwind frontend). The merged code lives in two branch folders:

| Folder | Branch | Stories | Contents |
|---|---|---|---|
| `code/aidlc/` | `ba` | US-01, US-02, US-03, US-04, US-08, US-09 | Auth, place order, my orders, feedback, user management, dashboard (routers: auth, orders, order_feedback, dashboard, feedback, users) |
| `code/aidlc-test/` | `front` | US-05, US-06, US-07, US-10 | Staff order management, payments/assignments, services catalog, deliveries (routers: order_management, payments, assignments, services, deliveries) |

Integrating the two branches into one tree is the team's job. Until then, each folder is built and tested on its own with the same commands. Both define `app.main:app` and the same models (user, order, payment, service), so merge them before running them together.

## Prerequisites
- Python 3.11+ and pip
- Node.js 18+ and npm
- Environment variables (optional, prefix `LAUNDRY_`): `LAUNDRY_DATABASE_URL` (default `sqlite:///./laundry.db`), `LAUNDRY_JWT_SECRET` (default `change-me-in-production`, override outside local dev), `LAUNDRY_CORS_ORIGINS`
- About 1 GB disk for `node_modules`

## Build Steps (repeat per branch folder, `<root>` = `code/aidlc` or `code/aidlc-test`)

### 1. Install backend dependencies
```bash
cd <root>/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Install frontend dependencies
```bash
cd <root>/frontend
npm install
```

### 3. Compile / build
```bash
# Backend: byte-compile check
cd <root>/backend && python -m compileall -q app
# Frontend: production build must exit 0
cd <root>/frontend && npm run build
```

### 4. Verify build success
- Backend `compileall` prints nothing and exits 0.
- `npm run build` writes `frontend/dist/`.

## Local wiring (must connect without manual changes)
- Backend: `cd <root>/backend && uvicorn app.main:app --port 8000`
- Frontend: `cd <root>/frontend && npm run dev` (port 5173)
- The Vite dev server proxies `/api` to `http://localhost:8000`. All backend routes are mounted under `/api`, and CORS allows `http://localhost:5173`.
- Health: `GET http://localhost:8000/health` and (in `code/aidlc`) `GET /api/health`.

## Troubleshooting
- **ModuleNotFoundError: app**: run commands from `<root>/backend`.
- **Port 8000 in use**: stop the other process. The frontend proxy expects 8000.
- **npm peer errors**: retry `npm install --legacy-peer-deps`.
- **Stale SQLite schema** (tables are created with `create_all`, with no migrations): delete `laundry.db`.
