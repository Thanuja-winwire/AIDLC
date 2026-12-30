# SkillTrack Unit Dependencies

## Dependency matrix

| Unit | Depends on `skilltrack-api` | Depends on `skilltrack-web` |
|---|---|---|
| `skilltrack-api` | - | No |
| `skilltrack-web` | Yes (REST over HTTP) | - |

## Build order

1. `skilltrack-api`
2. `skilltrack-web`, written against the finished API's actual routes and response shapes

## Integration points

| Point | Detail |
|---|---|
| Contract | REST JSON endpoints described by the API's OpenAPI document |
| Authentication | The web app sends the JWT as a bearer token on each request |
| Errors | The web app handles rejected sessions, denied access, and validation errors |
| Development wiring | Vite dev proxy to the API, with matching default ports |
| Separate deployment | Configurable API address in the web app and allowed origins in the API |

## Shared resources

There is no shared code library. Only the API accesses the database.

## Boundary validation

- The dependency runs one way, with no cycle.
- The API can be tested without the web app.
- The web app's end-to-end flows need a running API.
