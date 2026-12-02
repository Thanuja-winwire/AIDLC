# Component Dependencies

## Backend dependency matrix (row depends on column)
| | Auth | Area/Slot | Vehicle | Reservation | Session | Fee | Violation | Report |
|---|---|---|---|---|---|---|---|---|
| Auth | - | | | | | | | |
| Area/Slot | x | - | | | | | | |
| Vehicle | x | | - | | | | | |
| Reservation | x | x | x | - | | | | |
| Session | x | x | x | x | - | x | | |
| Fee | x | | | | x | - | | |
| Violation | x | | x | | | | - | |
| Report | x | x | | x | x | x | x | - |

## Communication patterns
- Synchronous in-process calls between services; no message bus.
- Frontend to backend: REST/JSON over HTTP with a Bearer JWT.
- Dev wiring: Vite proxies `/api` to the backend on port 8000.

## Data flow
```
Browser (React) -> /api/* -> Router (auth + role guard)
   -> Service (rules, transaction) -> SQLAlchemy -> SQLite
```
