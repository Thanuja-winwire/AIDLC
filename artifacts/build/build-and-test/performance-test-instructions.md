# Performance Test Instructions

## Purpose
The specification has no strict performance targets. This is a lightweight sanity check for a small team's CRM.

## Targets (indicative)
- **Response time**: under 500 ms for 95% of list and detail requests
- **Concurrent users**: about 25
- **Error rate**: under 1%

## Run
Start the backend (`uvicorn app.main:app --port 8000`) with seeded data, then, for example:
```bash
# Login once, then load the lead list with a token
k6 run script.js     # or: hey -z 30s -c 25 -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/leads
```

## Analyse
- Compare p95 latency and the error rate with the targets above.
- Check for slow list endpoints (leads, reminders, reports) on larger datasets.

## If targets are missed
1. Check pagination and filters on the slow endpoint.
2. Add indexes on foreign keys and the status and due-date columns.
3. For more than light load, move from SQLite to PostgreSQL.
