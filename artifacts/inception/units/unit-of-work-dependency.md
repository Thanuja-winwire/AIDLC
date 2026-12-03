# Unit Dependency Matrix

| Unit | Depends on | Interface | Build order |
|---|---|---|---|
| backend | none | exposes REST API + JWT | 1 |
| frontend | backend | HTTP REST (`/api/...`, Bearer token) | 2 |

Frontend must be written against the backend's actual routes (verified by literal path during Build).
