# Build Instructions (Version 2)

Version 2 code is in `code/v2/`. Version 1 (`code/api`, `code/web`) is unchanged and is not what these instructions build.

## Prerequisites
- **API**: Python 3.11+, pip (dependencies in `code/v2/api/requirements.txt`)
- **Web**: Node.js 18+, npm (dependencies in `code/v2/web/package.json`)
- **Environment variables (API, `code/v2/api/.env`)**: `JWT_SECRET` (required, long random value), `CORS_ORIGINS` (must include `http://localhost:5173`), optional `DATABASE_URL` and `DEMO_PASSWORD`
- **Environment variables (Web, optional)**: `VITE_API_BASE_URL` (defaults to the dev proxy to `http://localhost:8000`)
- **System**: any OS, about 1 GB free memory, 500 MB disk
- Version 2 adds no new dependencies or settings for the skill gap dashboard.

## Build Steps

### 1. Install Dependencies
```bash
cd code/v2/api
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd ../web
npm install
```

### 2. Configure Environment
```bash
cd code/v2/api
cp .env.example .env     # set JWT_SECRET; when upgrading, copy the version 1 .env instead
cd ../web
cp .env.example .env     # optional
```

### 3. Build All Units
Run each from the repository root.
```bash
# API: compile check (no separate build step)
(cd code/v2/api && python -m compileall app)

# Web: typecheck (tsc --noEmit) then production build
(cd code/v2/web && npm run build)
```

### 4. Verify Build Success
- **Expected output**: `compileall` finishes with no errors; `npm run build` exits 0 with no TypeScript errors.
- **Build artifacts**: `code/v2/web/dist/` (static web bundle). The API runs from source.
- **Common warnings**: Vite chunk-size notices are acceptable.

### 5. Start Both Units Together
```bash
# Terminal 1 (new installation; leave out the seed on a database with real data)
cd code/v2/api && python -m app.seed && uvicorn app.main:create_app --factory --port 8000
# Terminal 2
cd code/v2/web && npm run dev
```
- API: `http://localhost:8000/api/health` returns 200.
- Web: `http://localhost:5173`. The dev server proxies `/api` to port 8000.
- The API's `CORS_ORIGINS` must contain `http://localhost:5173` when `VITE_API_BASE_URL` points directly at the API.

## Upgrading a Version 1 Database
The API creates the three new tables (`job_roles`, `job_role_skills`, `user_job_roles`) at start-up. There is no upgrade command and existing tables do not change.

1. Stop the version 1 API.
2. Back up the database (`code/api/skilltrack.db`, or the file named by `DATABASE_URL`).
3. Copy `code/api/skilltrack.db` and `code/api/.env` into `code/v2/api/`. If `DATABASE_URL` points elsewhere, check that it names the intended file.
4. Start the version 2 API **without** running the seed. The seed creates any missing demo accounts, including an administrator, with the demo password.

## Troubleshooting

### Dependency errors
- **Cause**: wrong Python or Node version, or a stale virtual environment.
- **Solution**: use Python 3.11+ and Node 18+, recreate `.venv`, rerun `npm install`.

### API fails to start with a settings error
- **Cause**: `JWT_SECRET` is missing.
- **Solution**: set it in `code/v2/api/.env`.

### Data from version 1 is missing
- **Cause**: the default database sits inside the API folder, so version 2 started with an empty one.
- **Solution**: stop the API and follow the upgrade steps above.

### TypeScript compile errors
- **Cause**: a type mismatch between the web API client and the API's response shapes.
- **Solution**: compare `code/v2/web/src/api/types.ts` with `code/v2/api/app/schemas.py`.

### Browser shows network or CORS errors
- **Cause**: port mismatch or the API is not running.
- **Solution**: run the API on 8000 and the web app on 5173, or add the web origin to `CORS_ORIGINS`.
