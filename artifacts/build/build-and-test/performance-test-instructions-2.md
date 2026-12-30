# Performance Test Instructions (Version 2)

## Purpose
The requirements target demo scale only, so performance testing is a light smoke check, not a formal load test.

## Performance Requirements
- **Response time**: under 500 ms for 95% of requests on seeded data
- **Concurrent users**: about 10
- **Error rate**: 0% under that load

## Setup
```bash
cd code/v2/api && python -m app.seed && uvicorn app.main:create_app --factory --port 8000
```
Get an employee token and an administrator token via `POST /api/auth/login`.

## Run
```bash
# Example with hey (or any similar tool)
hey -n 500 -c 10 -H "Authorization: Bearer <employee-token>" http://localhost:8000/api/programs
hey -n 500 -c 10 -H "Authorization: Bearer <employee-token>" http://localhost:8000/api/skill-gaps/me
hey -n 200 -c 10 -H "Authorization: Bearer <admin-token>" http://localhost:8000/api/skill-gaps/organisation
hey -n 100 -c 10 -m POST -T "application/json" \
  -d '{"email":"employee@skilltrack.example","password":"SkillTrack123!"}' http://localhost:8000/api/auth/login
```
Password hashing makes login slower than other calls; judge it separately.

## Analyze
- Compare p95 latency and error rate with the targets.
- Gaps are calculated on every request. The organisation view grows with the number of active users, so measure it with more users if the real organisation is much larger than the demo data.
- Note that SQLite serializes writes, so write-heavy load is out of scope.
- If targets are missed, check for per-row queries in list and overview endpoints.
