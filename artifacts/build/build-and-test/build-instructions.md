# Build Instructions

## Prerequisites
- Python 3.11+, Node.js 18+ and npm
- Backend deps: `code/backend/requirements.txt`; frontend deps: `code/frontend/package.json`
- Environment variables (defaults exist): `JWT_SECRET`, `ADMIN_EMAIL` (default `admin@example.com`), `ADMIN_PASSWORD` (default `ChangeMe123!`), `DATABASE_URL` (SQLite)
- Any OS, ~1 GB disk

## Build Steps

### 1. Install Dependencies
```bash
cd code/backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

### 2. Configure Environment
```bash
cd code/backend && cp .env.example .env
```

### 3. Build
Compile check for the backend, production build for the frontend (the frontend build must exit clean before any runtime checks):
```bash
cd code/backend && python -m compileall app
cd ../frontend && npm run build
```

### 4. Start Both Units Together
```bash
cd code/backend && uvicorn app.main:app --port 8000
cd code/frontend && npm run dev     # port 5173, proxies /api to http://localhost:8000
```
Connectivity check: `curl http://localhost:5173/api/health` (or open `/docs` on 8000) must reach the backend through the Vite proxy. Frontend and backend ports must match the proxy target (8000).

### 5. Verify Build Success
- Expected: backend imports without error, `dist/` created by the frontend build
- Artifacts: `code/frontend/dist/`
- Warnings: bundle-size notices are acceptable

## Troubleshooting
- **Dependency errors**: upgrade pip / use a clean venv; delete `node_modules` and re-run `npm install`.
- **Compile/build errors**: read the first reported file/line; fix the missing import or manifest entry.
- **Frontend cannot reach API**: confirm backend on port 8000 and the proxy in `vite.config.js`.
