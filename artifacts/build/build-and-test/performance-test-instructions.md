# Performance Test Instructions

## Purpose
Check the main read and write paths stay responsive under modest load. The app is a learning portal, so only light checks are required.

## Targets (per folder, local, single uvicorn worker)
- p95 response time under 500 ms for list/read endpoints; under 1 s for quiz submit and certificate PDF
- Throughput at least 50 requests/second on reads
- Error rate below 1% with 50 concurrent users

## Run
```bash
cd <F>/backend && uvicorn app.main:app --port 8000
# k6 (or any equivalent)
k6 run --vus 50 --duration 60s perf.js
```
Script targets: `GET /api/health`, course list, quiz fetch (`code/aidlc-test`), enrollment list (`code/aidlc`), and one authenticated write per folder (attempt submit / enroll).

## Analyse
Record p95, throughput and errors per endpoint in the Verify results. Likely bottlenecks: N+1 queries in instructor roster and admin lists, password hashing (bcrypt) on login, PDF generation.
