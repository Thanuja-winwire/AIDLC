# Unit Dependency Matrix

| Unit | Depends on | Communication |
|---|---|---|
| backend | none | exposes REST API (JSON over HTTP, token auth) |
| frontend | backend | calls the backend REST API |

**Build order**: backend, then frontend.
No circular dependencies. The shared contract is the backend's OpenAPI schema.
