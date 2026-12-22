# Unit Dependencies

## Dependency Matrix

| Unit | Depends on portal-api | Depends on portal-web |
|---|---|---|
| portal-api | - | No |
| portal-web | Yes (HTTP API) | - |

## External Dependencies

| Unit | Dependency |
|---|---|
| portal-api | PostgreSQL database |
| portal-web | A running portal-api |

## Integration Contract
- portal-api owns the endpoint paths, request and response shapes, error format and session handling.
- The contract is defined during Design. portal-web is built against the API's actual code.
- Local default settings for both units must connect without manual changes (API address, ports, cross-origin access).

## Build Order
1. **portal-api**: no dependency on the other unit
2. **portal-web**: starts once the API is complete

## Validation
- There are no circular dependencies.
- The units share no code and only portal-api touches the database.
