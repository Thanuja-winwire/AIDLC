# Performance Test Instructions

## Purpose
Check the requirement that common pages and API calls respond within about 2 seconds under light load.

## Targets

| Measure | Target |
|---|---|
| Response time | 97.5th percentile under 2000 ms |
| Errors and non-2xx responses | 0 |

Ten concurrent connections is the assumed meaning of "light load". No throughput target was set.

## Setup

Start both applications as in Scenario 2 of the integration instructions, and keep them running. From a second terminal:

```bash
WEB=http://localhost:5173
curl -sf -c learner.txt -H "Origin: $WEB" -H "Content-Type: application/json" \
  -d '{"name":"Load Tester","email":"load@example.com","password":"password123"}' \
  http://localhost:4000/api/auth/register
TOKEN=$(awk '$6=="mlp_session"{print $7}' learner.txt)
```

If that email is already registered, send `email` and `password` to `/api/auth/login` instead. Publish a few courses first so the catalog is not empty.

## Run

```bash
for path in /api/catalog /api/me/courses /api/me/certificates; do
  npx --yes autocannon@7 -c 10 -d 20 -l -H "cookie: mlp_session=$TOKEN" "http://localhost:4000$path"
done
rm -f learner.txt
```

## Analyze

Compare each latency table and error count with the targets. If a target is missed, check database query counts and indexes first, then rerun.

These results come from a local machine and do not predict hosted performance. Stress testing is out of scope.
