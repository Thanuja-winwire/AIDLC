# Component Dependencies — crm-app

## Backend dependency matrix (row depends on column)
| | core | auth_users | customers | leads | pipeline | reminders | interactions | reports |
|---|---|---|---|---|---|---|---|---|
| auth_users | X | | | | | | | |
| customers | X | | | | | | | |
| leads | X | | X | | X | | | |
| pipeline | X | | | X (model) | | | | |
| reminders | X | | | | | | | |
| interactions | X | | | | | | | |
| reports | X | | | | | | | |
| dashboard | X | | | | X | X | X | X |

Models (SQLAlchemy) are shared in `models.py`; no circular service imports (pipeline uses the Lead model, not the leads service; leads calls the pipeline service).

## Communication patterns
- Frontend to backend: REST/JSON over HTTP, `Authorization: Bearer <jwt>`. Dev: Vite proxy forwards `/api` to the backend on port 8000.
- Backend to database: SQLAlchemy ORM (SQLite dev, PostgreSQL-ready).
- No inter-service messaging, no background jobs.

## Data flow
```
Browser (React + TanStack Query)
   |  /api/* with JWT
   v
FastAPI router --> service --> SQLAlchemy models --> SQLite/PostgreSQL
   ^                 |
   |                 +-- scope_query (ownership)  / StageHistory write
   +-- JSON response / {detail} error
```

Notification flow: bell polls `GET /api/notifications/count` every 30s; the dashboard and reminders list fetch due/overdue items on demand.
