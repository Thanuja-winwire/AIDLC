# SkillTrack

Employee skill management for Employees, Managers and Administrators.

- `api/` — FastAPI + SQLAlchemy + SQLite REST API
- `web/` — React + TypeScript + Vite + Tailwind web app

## API setup

Requires Python 3.11+. From `code/api`:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then set JWT_SECRET (a long random value)
python -m app.seed                 # creates the demo data (safe to repeat)
uvicorn app.main:create_app --factory --port 8000
```

The API listens on http://localhost:8000/api (health check: `/api/health`,
interactive docs: `/docs`). The web app is expected at http://localhost:5173
(`CORS_ORIGINS` in `.env`).

## Web setup

Requires Node.js 18+. From `code/web`, with the API running:

```bash
npm install
cp .env.example .env               # optional; the defaults work locally
npm run dev                        # http://localhost:5173
```

In development the web app proxies `/api` to `http://localhost:8000`, so no extra
configuration is needed. To point it at a different API, set `VITE_API_BASE_URL` in
`.env` and add the web address to the API's `CORS_ORIGINS`.

Other commands: `npm run build` (typecheck and production build), `npm test`.

Sign in as a demo user below. Employees land on Progress, managers on Team and
administrators on Employees.

## Demo accounts

| Role | Email |
|---|---|
| Administrator | admin@skilltrack.example |
| Manager | manager@skilltrack.example |
| Employee | employee@skilltrack.example |

Password: `SkillTrack123!` unless `DEMO_PASSWORD` is set. Demonstration only; change it
before any shared deployment.

## Tests

- API: from `code/api`, `pytest`
- Web: from `code/web`, `npm test`
