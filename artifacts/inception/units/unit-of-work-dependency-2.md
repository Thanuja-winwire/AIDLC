# Unit Dependencies (Version 2)

## Dependency Matrix

| Unit | Depends on portal-api | Depends on portal-web |
|---|---|---|
| portal-api | - | No build or run dependency; needs the verification page's address as configuration |
| portal-web | Yes (HTTP API) | - |

## External Dependencies

| Unit | Dependency |
|---|---|
| portal-api | PostgreSQL database |
| portal-web | A running portal-api |

## Integration Contract
- portal-api owns the endpoint paths, request and response shapes, error format and session handling.
- The contract is defined during Design. portal-web is built against the API's actual code.
- The certificate lookup is public. The contract must let portal-web tell apart a result, "not found", "too many lookups" and a failed request.
- The verification address that portal-api prints on PDFs must match the page route in portal-web, including direct links.
- Local default settings for both units must connect without manual changes (API address, ports, cross-origin access, verification page address).

## Build Order
1. **portal-api**: no build dependency on the other unit
2. **portal-web**: starts once the API is complete

## Validation
- There are no circular build or run dependencies.
- The verification page address is a configuration value, not a call from portal-api to portal-web.
- The units share no code and only portal-api touches the database.
