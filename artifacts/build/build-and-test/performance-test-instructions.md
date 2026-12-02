# Performance Test Instructions

## Purpose
This is a small SQLite-backed system with no formal performance NFRs. These are optional sanity checks and are not a release gate.

## Targets (informal)
- **Response time**: p95 under 300 ms for read endpoints
- **Concurrent users**: about 20
- **Error rate**: under 1%

## Run
Start the backend: `cd code/backend && uvicorn app.main:app --port 8000`, then get a token via `/api/auth/login`.
```bash
# Example with k6 (optional tool)
k6 run --vus 20 --duration 30s script.js   # GET /api/areas, /api/slots, /api/reports/occupancy
```

## Analyse
Compare the p95 latency and error rate with the targets. If slots or sessions queries are slow, add indexes or pagination.

## Notes
SQLite serializes writes, so concurrent write tests (entry/exit) show lower throughput. For production loads use PostgreSQL via `DATABASE_URL`.
