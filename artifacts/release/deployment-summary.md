# Deployment Summary

- **Live URL:** http://3.92.155.73
- **Health check:** http://3.92.155.73/api/health returned HTTP 200 (checked 2026-12-04T05:18:23Z)
- **Cloud / region:** AWS us-east-1
- **Pipeline run:** 47272701233 (succeeded)

## What was deployed
- Frontend built and served by nginx on port 80.
- Backend (FastAPI) running as a service; nginx proxies `/api/` to it and strips the prefix.
- Database: private RDS PostgreSQL. Settings are read from Secrets Manager on the server.

## History
- First run failed: the nginx configuration was broken by a cleanup command.
- Fix: `deploy.sh` now writes a complete minimal `nginx.conf`. The second run succeeded.

## Notes
- HTTP only, no TLS.
- Visual UI check and PostgreSQL concurrency checks are still not performed.
