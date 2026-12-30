# SkillTrack

Employee skill management for Employees, Managers and Administrators.

- `api/` — FastAPI + SQLAlchemy + SQLite REST API (this section)
- `web/` — React web app (added by the web unit)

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

## Demo accounts

| Role | Email |
|---|---|
| Administrator | admin@skilltrack.example |
| Manager | manager@skilltrack.example |
| Employee | employee@skilltrack.example |

Password: `SkillTrack123!` unless `DEMO_PASSWORD` is set. Demonstration only; change it
before any shared deployment.

## Tests

From `code/api`: `pytest`
