# SonarQube Fix Log — round 1

**Scan**: 2026-12-30T08:58:05+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-a577f9b9 | `api/app/config.py` | 14 | `python:S2068` | Needs decision | The issue is valid: `DEFAULT_DEMO_PASSWORD` is used for all demo accounts, including the administrator, when `DEMO_PASSWORD` is not set. Removing it changes documented setup and sign-in behaviour. A) Require `DEMO_PASSWORD` only when seeding: the seed stops with a clear message if it is unset, and the API still starts without it. No shared known password, but new installations need one more setup step; `.env.example`, the README, the seed message and the tests for this would need updating. B) Generate a random password when `DEMO_PASSWORD` is unset and print it once when accounts are created: setup needs no extra step, but the password can be lost and appears in terminal or log output. Existing accounts keep their old password on a re-run, so the message must not suggest otherwise. C) Keep the default for local demonstrations and review the issue in SonarQube (accept it, with the reason): no code change, but anyone who seeds a shared deployment without `DEMO_PASSWORD` gets accounts with a publicly documented password. |

Note: `code/v2/api/app/config.py` contains the same default. It is not in this issue list and was not changed. The README directs setup to `code/v2/api`, so the decision should cover that copy too.

Existing databases: none of these options changes the password of demo accounts that are already seeded.

## Test changes
None.
