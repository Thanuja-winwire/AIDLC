# Build Instructions

## Layout of the merged code
The stories were merged into two branches, each kept in its own folder. Nothing is integrated into one tree yet; build each folder on its own.

| Folder | Branch | Stories | Contents |
|---|---|---|---|
| `code/aidlc/` | `lms-backend` | US-09, US-01, US-05, US-04, US-08 | FastAPI backend (auth, enrollment, assessments, instructor) + React frontend (login/register, my courses, lesson view, instructor course/assessment editors) |
| `code/aidlc-test/` | `lms-frontend` | US-03, US-02, US-07, US-10, US-06, US-11 | FastAPI backend (courses, assessments, certificates, instructor, admin) + React frontend (quiz, certificates, roster, admin pages) |

## Prerequisites
- Python 3.11+, Node.js 20+ and npm 10+
- No external services: both backends use SQLAlchemy with the default local database from `app/core/config.py`
- Environment variables: optional overrides read by `app/core/config.py` (secret key, database URL, CORS origins); `VITE_API_URL` for the frontend (default `/api`)

## Build steps (repeat for each folder `<F>` = `code/aidlc` and `code/aidlc-test`)

### 1. Install backend dependencies
```bash
cd <F>/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Backend compile and import check
```bash
python -m compileall app
python -c "from app.main import app; print(app.title)"
ruff check app tests
```

### 3. Install and build the frontend
```bash
cd <F>/frontend
npm install
npm run build
```
Expected: `vite build` exits 0 and writes `dist/`.

### 4. Start both halves together
```bash
# terminal 1
cd <F>/backend && uvicorn app.main:app --port 8000
# terminal 2
cd <F>/frontend && npm run dev      # http://localhost:5173
```
- All backend routes are mounted under `/api` (plus `/api/health`).
- The frontend dev server runs on 5173 and proxies `/api` to `http://localhost:8000`; backend CORS defaults allow 5173.

## Known wiring risk to check in Verify
- `code/aidlc-test/frontend/vite.config.js` has a proxy `rewrite` that strips the `/api` prefix, while its backend mounts every route under `/api`. In dev, `/api/courses/...` would reach the backend as `/courses/...` and 404. `code/aidlc/frontend/vite.config.js` has no rewrite and is consistent. Verify must hit a real route through the dev proxy (`GET http://localhost:5173/api/health`) and fix the rewrite if it returns 404.
- The two backends use different auth libraries (`python-jose` in `code/aidlc`, `pyjwt` in `code/aidlc-test`) and different settings attribute names (`CORS_ORIGINS` vs `cors_origins`). Their tokens and models are not interchangeable until the branches are integrated.
- `code/aidlc-test/backend/app/main.py` lists an `app.auth.router` module that does not exist in that folder (auth lives in `code/aidlc`). It is skipped by design.

## Troubleshooting
- **Dependency errors**: use a clean venv / delete `node_modules` and reinstall.
- **`ModuleNotFoundError: app...`**: run commands from the `backend/` directory.
- **Frontend 404 on `/api/*`**: see the proxy note above.
