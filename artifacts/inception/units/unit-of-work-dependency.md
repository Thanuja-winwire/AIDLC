# Unit Dependencies

## Dependency Matrix

| Unit | Depends on `backend-api` | Depends on `web-app` |
|---|---|---|
| `backend-api` | - | No |
| `web-app` | Yes (at run time, over HTTP) | - |

## Integration

| Aspect | Approach |
|---|---|
| Communication | The web app calls the API over HTTP |
| Contract | The API defines paths, request and response shapes, and errors. The web app follows them. |
| Sign-in | The API issues and checks sign-in. The mechanism is chosen in design. |
| Data | Only the API reads or writes the database |
| Business rules | Scoring, status and ownership rules are enforced by the API |
| Local setup | Two processes with matching default settings |

## Build Order

1. `backend-api`: design and build first, so the contract is real
2. `web-app`: build against the actual API source

There are no circular dependencies.
