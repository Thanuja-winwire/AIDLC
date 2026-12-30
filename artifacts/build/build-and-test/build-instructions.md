# Build Instructions

## Prerequisites
- **API**: Python 3.11+, pip (dependencies in `code/api/requirements.txt`)
- **Web**: Node.js 18+, npm (dependencies in `code/web/package.json`)
- **Environment variables (API, `code/api/.env`)**: `JWT_SECRET` (required, long random value), `CORS_ORIGINS` (must include `http://localhost:5173`), optional `DEMO_PASSWORD`
- **Environment variables (Web, optional)**: `VITE_API_BASE_URL` (defaults to the dev proxy to `http://localhost:8000`)
- **System**: any OS, about 1 GB free memory, 500 MB disk

## Build Steps

### 1. Install Dependencies
```bash
cd code/api
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd ../web
npm install
```

### 2. Configure Environment
```bash
cd code/api
cp .env.example .env
# edit .env: set JWT_SECRET to a long random value
cd ../web
cp .env.example .env     # optional
```

### 3. Build All Units
```bash
# API: compile check (no separate build step)
cd code/api && python -m compileall app

# Web: typecheck (tsc --noEmit) then production build
cd code/web && npm run build
```

### 4. Verify Build Success
- **Expected output**: `compileall` finishes with no errors; `npm run build` exits 0 with no TypeScript errors.
- **Build artifacts**: `code/web/dist/` (static web bundle). The API runs from source.
- **Common warnings**: Vite chunk-size notices are acceptable.

### 5. Start Both Units Together (whole-application wiring)
```bash
# Terminal 1
cd code/api && python -m app.seed && uvicorn app.main:create_app --factory --port 8000
# Terminal 2
cd code/web && npm run dev
```
- API: `http://localhost:8000/api/health` returns 200.
- Web: `http://localhost:5173`. The dev server proxies `/api` to port 8000, so no extra configuration is needed.
- The API's `CORS_ORIGINS` must contain `http://localhost:5173` when `VITE_API_BASE_URL` points directly at the API.

## Troubleshooting

### Dependency errors
- **Cause**: wrong Python or Node version, or a stale virtual environment.
- **Solution**: use Python 3.11+ and Node 18+, recreate `.venv`, rerun `npm install`.

### API fails to start with a settings error
- **Cause**: `JWT_SECRET` is missing.
- **Solution**: set it in `code/api/.env`.

### TypeScript compile errors
- **Cause**: a type mismatch between the web API client and the API's response shapes.
- **Solution**: compare `code/web/src/api` types with `code/api/app/schemas.py` and fix the mismatch.

### Browser shows network or CORS errors
- **Cause**: port mismatch or the API is not running.
- **Solution**: run the API on 8000 and the web app on 5173, or add the web origin to `CORS_ORIGINS`.
