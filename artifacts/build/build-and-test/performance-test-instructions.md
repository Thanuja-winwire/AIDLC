# Performance Test Instructions

Performance was not a stated requirement for this Simple-workflow, record-only marketplace, so this is an optional smoke check.

## Targets (informal)
- p95 response < 500 ms for list and read endpoints
- Error rate < 1%
- 25 concurrent users

## Run
```bash
cd code/backend && uvicorn app.main:app --port 8000
# with a token from login:
hey -z 30s -c 25 -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/projects
```
Any equivalent tool (k6, ab) works.

## Analyse
Compare latency and error rate with the targets. SQLite is single-writer, so write-heavy load is expected to be the first bottleneck; move to PostgreSQL if that matters.
