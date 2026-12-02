# Unit Dependencies

| Unit | Depends on | Nature |
|---|---|---|
| backend-api | none | Standalone; owns the SQLite database |
| frontend-web | backend-api | Runtime REST calls (JWT bearer auth) |

## Notes
- Build and design order: backend-api, then frontend-web.
- The frontend must call only routes that exist in the backend, verified by literal path.
- Local dev: backend on port 8000, frontend dev server proxies `/api` to it.
