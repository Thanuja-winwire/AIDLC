# Build Instructions

## Prerequisites
- **Backend**: Python 3.11+, pip (`code/backend/requirements.txt`)
- **Frontend**: Node.js 18+, npm (`code/frontend/package.json`)
- **Environment variables** (backend, optional; defaults exist): `SECRET_KEY`, `DATABASE_URL` (default SQLite file), `CORS_ORIGINS` (default includes http://localhost:5173)
- **System**: any OS, ~1 GB disk

## Build Steps

### 1. Install Dependencies
```bash
cd code/backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

### 2. Configure Environment
No setup is required for local development. On first start the backend seeds an admin account (`admin` / `admin12345`) and default hourly rates (car 2.00, motorcycle 1.00, truck 4.00). The Vite dev server (port 5173) proxies `/api` to the backend (port 8000).

### 3. Build All Units
```bash
# Backend: byte-compile check
cd code/backend && python -m compileall app
# Frontend: typecheck + production build
cd code/frontend && npm run build
```

### 4. Verify Build Success
- Backend compileall exits 0.
- Frontend `npm run build` exits 0 with the `tsc` type check clean and output in `code/frontend/dist/`.
- A passing test suite does not prove a clean compile, so run both.

### 5. Start Both Units Together (smoke check)
```bash
# Terminal 1
cd code/backend && uvicorn app.main:app --port 8000
# Terminal 2
cd code/frontend && npm run dev
```
- Open http://localhost:5173. The login screen must load.
- `curl http://localhost:5173/api/health` (proxied) should reach the backend, which is on port 8000.
- Primary flow, exercised for real (not just a health check): log in as `admin` / `admin12345` via `POST /api/auth/login`, then call `GET /api/auth/me`.
- At least one read and one write per entity: create and list areas, slots, vehicles, reservations, sessions (entry and exit), payments and violations. See the integration instructions.

## Troubleshooting

### Dependency errors
- **Cause**: Python or Node version too old, or a stale environment.
- **Solution**: Use Python 3.11+ and Node 18+. Recreate the venv or delete `node_modules` and reinstall.

### Compilation errors
- **Cause**: Type mismatch in the frontend.
- **Solution**: Read the `tsc` output, fix the referenced file and rerun `npm run build`.

### Frontend cannot reach the backend
- **Cause**: Backend not running on port 8000.
- **Solution**: Start the backend on port 8000. The CORS defaults already allow port 5173.
