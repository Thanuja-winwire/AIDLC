# Parking Management System - Backend API

FastAPI + SQLAlchemy + SQLite REST API. All routes are under `/api`.

## Run locally

```bash
cd code/backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive docs: http://localhost:8000/docs

On first start the database (`parking.db`) is created and seeded with:
- an admin account: `admin` / `admin12345` (override with `ADMIN_USERNAME` / `ADMIN_PASSWORD`)
- default hourly rates: car 2.00, motorcycle 1.00, truck 4.00

## Configuration (environment variables)

| Variable | Default |
|---|---|
| `DATABASE_URL` | `sqlite:///./parking.db` |
| `SECRET_KEY` | dev value - set your own outside development |
| `ACCESS_TOKEN_MINUTES` | `480` |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` |

## Tests

```bash
pytest
```

## Main endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` |
| Users (admin) | `GET/POST /api/users`, `PATCH /api/users/{id}` |
| Inventory | `/api/areas`, `/api/slots` (admin writes, any user reads) |
| Vehicles | `/api/vehicles` |
| Reservations | `GET/POST /api/reservations`, `POST /api/reservations/{id}/cancel` |
| Sessions | `POST /api/sessions/entry`, `POST /api/sessions/{id}/exit`, `POST /api/sessions/{id}/payments`, `GET /api/sessions` |
| Rates | `GET /api/rates`, `PUT /api/rates/{vehicle_type}` (admin) |
| Violations | `GET/POST /api/violations`, `POST /api/violations/{id}/payments`, `POST /api/violations/{id}/waive` (admin) |
| Reports | `GET /api/reports/occupancy` (staff), `GET /api/reports/range?date_from=&date_to=` (admin) |

All timestamps are UTC.
