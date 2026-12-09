# Unit Dependencies

| Unit | Depends on | Interface |
|---|---|---|
| backend | none | Publishes REST/JSON API with bearer-token auth |
| frontend | backend | Calls backend `/api/*` endpoints |

Build order: backend, then frontend. No circular dependencies. Runtime: both must run for the UI to work; backend is usable alone.
