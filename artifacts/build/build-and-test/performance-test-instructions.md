# Performance Test Instructions

No strict performance NFRs were specified. A light check is sufficient.

- Tool: `locust` or `hey` against `http://localhost:8000/api`.
- Scenario: 50 concurrent users hitting availability and login for 60s.
- Target: p95 latency under 500 ms, error rate under 1%.
- Concurrency check: fire parallel reservation requests for one slot and time window. Exactly one must succeed.
