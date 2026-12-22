# Performance Test Instructions (Version 2)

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

## Run: signed-in calls

```bash
for path in /api/catalog /api/me/courses /api/me/certificates; do
  npx --yes autocannon@7 -c 10 -d 20 -l -H "cookie: mlp_session=$TOKEN" "http://localhost:4000$path"
done
rm -f learner.txt
```

## Run: certificate lookup

The lookup allows 10 requests a minute from one address, so it cannot be load tested for longer. Send exactly 10, using a real certificate ID, after waiting 60 seconds since the last lookup:

```bash
CERT=MLP-2027-ABCD2345   # replace with an issued certificate ID
npx --yes autocannon@7 -c 10 -a 10 -l "http://localhost:4000/api/verify/$CERT"
```

This is a small sample. It shows the lookup is within the target, not how it behaves with many visitors.

## Analyze

Compare each latency table and error count with the targets. If a target is missed, check database query counts and indexes first, then rerun.

These results come from a local machine and do not predict hosted performance. Stress testing is out of scope.
