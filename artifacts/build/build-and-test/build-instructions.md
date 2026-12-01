# Build Instructions

## Prerequisites
- **Python** 3.11+, **Node.js** 18+ with npm, **Docker** (for PostgreSQL)
- **Environment variables** (`code/backend/.env`, copy from `.env.example`): `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRE_MINUTES`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGINS`, `RUN_SCHEDULER`, `EXPIRY_INTERVAL_MINUTES`
- **System**: any OS, about 2 GB RAM, 1 GB disk

## Build Steps

### 1. Install Dependencies
```bash
cd code/backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cd ../frontend && npm install
```

### 2. Configure Environment
```bash
cd code && docker compose up -d          # PostgreSQL on 5432
cp backend/.env.example backend/.env
```

### 3. Build / Compile Check (gate before any runtime check)
```bash
cd code/backend && python -m compileall -q app tests
cd ../frontend && npm run build           # runs tsc + vite build
```
Both must exit 0 before running tests or starting servers.

### 4. Start Both Units Together
```bash
# terminal 1
cd code/backend && uvicorn app.main:app --port 8000
# terminal 2
cd code/frontend && npm run dev           # port 5173
```
- Frontend proxies `/api/*` to `http://localhost:8000`, stripping the `/api` prefix. Backend routes are mounted without `/api`.
- Backend CORS origin `http://localhost:5173` matches the Vite dev server.
- Connectivity check: `curl http://localhost:5173/api/health` should return 200 through the proxy, if the backend exposes a health route. Otherwise use the login call in the integration instructions.

### 5. Verify Build Success
- Backend log shows startup, table creation and admin seeding with no traceback.
- `frontend/dist/` exists after `npm run build`.

## Troubleshooting
- **Cannot connect to the database**: confirm `docker compose ps` shows Postgres up and `DATABASE_URL` matches `docker-compose.yml`.
- **Frontend gets 404 on API calls**: check that the Vite proxy rewrite strips `/api`.
- **Type errors in `npm run build`**: fix them, because tests alone do not catch them.
