# Performance Test Instructions

## Targets (smoke-level, SQLite single instance)
- p95 response time under 500 ms for list/read endpoints (`GET /api/orders`, `/api/services`, `/api/dashboard`)
- Throughput of at least 50 requests/second on reads
- Error rate under 1%
- 25 concurrent users

## Setup
```bash
cd <root>/backend && LAUNDRY_DATABASE_URL=sqlite:///./perf.db uvicorn app.main:app --port 8000
```
Register a user and obtain a JWT as in the integration instructions, then seed about 500 orders via `POST /api/orders`.

## Run (k6 or any equivalent tool)
```bash
k6 run --vus 25 --duration 60s perf.js   # GET /api/orders, /api/dashboard with the bearer token
```
Run a stress step as well: ramp to 100 VUs and note when errors or latency exceed the targets.

## Analyse
Record p95 latency, requests/second, and error rate. SQLite write locking under concurrent `POST /api/orders` is the likely bottleneck, so consider PostgreSQL if write load matters.
