# Build Instructions

## Prerequisites
- **Build tools**: Python 3.11+ with pip; Node 18+ with npm
- **Dependencies**: `code/backend/requirements.txt` (FastAPI, SQLAlchemy, JWT/password libs, pytest); `code/frontend/package.json` (React, Vite, Tailwind, React Query, Recharts, Vitest)
- **Environment variables**: copy `code/backend/.env.example` to `code/backend/.env` (secret key, database URL, default admin credentials, CORS origins)
- **System**: any OS, ~1 GB free disk. The default database is SQLite, so no external services are needed.

## Build Steps

### 1. Install Dependencies
```bash
cd code/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

cd ../frontend
npm install
```

### 2. Configure Environment
```bash
cd code/backend
cp .env.example .env
```

### 3. Build All Units
Single unit `crm-app`. Compile-check the backend and build the frontend:
```bash
cd code/backend && python -m compileall app tests
cd ../frontend && npm run build
```

### 4. Verify Build Success
- Backend: `compileall` exits 0.
- Frontend: Vite prints a build summary and writes `code/frontend/dist/`.
- Acceptable warnings: chunk-size warning from Recharts.

## Run the whole application (smoke check)
```bash
# Terminal 1
cd code/backend && uvicorn app.main:app --port 8000
# Terminal 2
cd code/frontend && npm run dev     # http://localhost:5173
```
Wiring: the frontend dev server proxies `/api` to `http://localhost:8000` (`vite.config.js`), and CORS in the backend allows `http://localhost:5173`. No manual port or proxy changes are needed.

## Troubleshooting

### Dependency install errors
- **Cause**: Python older than 3.11 or Node older than 18.
- **Solution**: Upgrade the runtime and recreate the venv or `node_modules`.

### Frontend cannot reach the API
- **Cause**: Backend not running on port 8000.
- **Solution**: Start uvicorn on port 8000, or update the proxy target in `vite.config.js`.
