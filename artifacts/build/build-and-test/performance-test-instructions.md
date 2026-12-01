# Performance Test Instructions

## Purpose
A light baseline check. The spec has no strict performance targets.

## Targets (baseline)
- Response time: p95 under 500 ms for list and detail reads
- Concurrent users: 50
- Error rate: under 1%

## Run
```bash
# with backend running against PostgreSQL and seeded data
k6 run --vus 50 --duration 60s perf.js   # GET /listings, GET /listings/{id}
```
`perf.js` is a short k6 script that logs in once and loops over the read endpoints. If k6 is unavailable, use `hey -z 60s -c 50 -H "Authorization: Bearer <token>" http://localhost:8000/listings`.

## Analyse
Compare p95 latency and error rate with the targets. Look at slow queries on listing browse, which is filtered by status and expiry.

## If targets are missed
Add indexes on listing status and expiry, and paginate list endpoints.
