# SkillTrack

Employee skill management for Employees, Managers and Administrators, including a skill
gap dashboard that compares recorded skills with the requirements of each job role.

A **job role** is a job position with required skills. It is separate from the access
role (Employee, Manager or Administrator) and grants no permissions.

- `api/` — FastAPI + SQLAlchemy + SQLite REST API
- `web/` — React + TypeScript + Vite + Tailwind web app

## Upgrading from version 1

Skip this section for a new installation. Version 2 adds three tables (job roles, their
required skills and each user's job role). Existing tables are not changed, and the API
creates the new ones when it starts, so there is no upgrade command.

The default database is `skilltrack.db` inside the API folder, so version 2 in
`code/v2/api` does **not** see the version 1 database unless you copy it:

1. Stop the version 1 API.
2. Back up the database (`code/api/skilltrack.db`, or the file named by `DATABASE_URL`).
3. Copy `code/api/skilltrack.db` and `code/api/.env` into `code/v2/api/`. If
   `DATABASE_URL` points somewhere else, check that it still names the intended file.
4. Set up and start the version 2 API as below, **without** running `python -m app.seed`.

Every user starts without a job role. An administrator creates the job roles and then
assigns them in the employee form.

Do not run the seed on a database with real data: it creates any missing demo accounts,
including an administrator, with the demo password.

## API setup

Requires Python 3.11+. From `code/v2/api`:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then set JWT_SECRET (a long random value); skip if upgrading
python -m app.seed                 # new installations only: creates the demo data
uvicorn app.main:create_app --factory --port 8000
```

The API listens on http://localhost:8000/api (health check: `/api/health`,
interactive docs: `/docs`). The web app is expected at http://localhost:5173
(`CORS_ORIGINS` in `.env`).

## Web setup

Requires Node.js 18+. From `code/v2/web`, with the API running:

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

| Access role | Email | Job role |
|---|---|---|
| Administrator | admin@skilltrack.example | none |
| Manager | manager@skilltrack.example | Engineering Manager |
| Employee | employee@skilltrack.example | Software Developer |

Password: `SkillTrack123!` unless `DEMO_PASSWORD` is set. Demonstration only; change it
before any shared deployment.

The seed can be run again safely. It gives an existing demo account its sample job role
if it has none, and otherwise leaves existing records as they are.

## Tests

- API: from `code/v2/api`, `pytest`
- Web: from `code/v2/web`, `npm test`
