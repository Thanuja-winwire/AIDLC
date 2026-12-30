# SonarQube Fix Log — round 1

**Scan**: 2026-12-30T06:32:56+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-390e35e4 | `web/src/api/client.ts` | 7 | `tssecurity:S8475` | Fixed | `tokenStore.set` now stores a token only if it uses the characters allowed in a bearer token (RFC 6750). Anything else raises an error and is not stored. |
| SQ-a577f9b9 | `api/app/config.py` | 14 | `python:S2068` | Needs decision | The value is the default password for the demo accounts, so removing it changes how seeding works. A) Require `DEMO_PASSWORD` when seeding: nothing is left in the code, but everyone who seeds must set it first. B) Generate a random password when it is unset and print it once: no setup step, but the password differs between databases, and accounts that already exist keep their old one. C) Keep the default for local demos and have a reviewer mark the issue in SonarQube as accepted or safe: no change in behaviour, but anyone who reads the code knows the password of a demo database seeded without an override. |
| SQ-4fb6970a | `api/app/schemas.py` | 22 | `python:S8786` | Fixed | Rewrote the email pattern so the domain can match in only one way. It is intended to accept the same addresses as before. |
| SQ-710054b1 | `web/src/api/client.ts` | 1 | `typescript:S8786` | Fixed | Replaced the trailing-slash regular expression with a linear loop. |
| SQ-64bf1946 | `web/src/pages/admin/EmployeeDialog.tsx` | 17 | `typescript:S8786` | Fixed | Applied the same email pattern change as in the API. |

## Test changes
None.
