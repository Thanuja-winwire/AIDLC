# Performance Test Instructions

## Purpose
Basic sanity check that the platform responds acceptably under light load. No formal performance targets were specified, so these are modest guidelines.

## Targets
- **Response time**: p95 < 500 ms for list and detail endpoints
- **Throughput**: 50 requests/second
- **Concurrent users**: 50
- **Error rate**: < 1%

## Setup
```bash
cd code && docker compose up --build -d
```
Seed some data (e.g. 200 products and 500 requests) via the API.

## Run
```bash
# example with k6
k6 run --vus 50 --duration 2m script.js
```
Script should log in, then call `GET /api/products`, `GET /api/requests`, and `GET /api/requests/{id}`.

## Analyze
Compare p95 latency, throughput and error rate against targets. Check list endpoints are paged and that queries do not run N+1.

## Optimization
If targets are missed: add indexes on owner, status and technician columns, tune the connection pool, and re-run.
