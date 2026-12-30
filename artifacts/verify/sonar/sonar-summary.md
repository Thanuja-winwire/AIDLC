# SonarQube Summary (report only)

- **Quality gate:** OK
- **Verdict:** FAIL (one issue has high impact)
- **Issues:** 5 (1 high, 4 medium)
- **Coverage:** 92.3%
- **Duplication:** 0.0%
- **Lines of code:** 3261
- **Analysis time:** 2026-12-30T06:32:56+0000
- **Dashboard:** https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-skill-track-a26744d0&branch=master

The dashboard labels the branch `master` because the scan is published to the SonarQube project's main branch.

## Issues
| Severity | File | Line | Rule | Finding |
|---|---|---|---|---|
| High (must fix) | `web/src/api/client.ts` | 7 | `tssecurity:S8475` | Unsanitized input written to browser storage |
| Medium | `web/src/api/client.ts` | 1 | `typescript:S8786` | Regular expression may backtrack excessively |
| Medium | `web/src/pages/admin/EmployeeDialog.tsx` | 17 | `typescript:S8786` | Regular expression may backtrack excessively |
| Medium | `api/app/schemas.py` | 22 | `python:S8786` | Regular expression may backtrack excessively |
| Medium | `api/app/config.py` | 14 | `python:S2068` | Possible hard-coded password |

## Note on the high finding
Line 7 saves the sign-in token to the browser tab's session storage. From reading the code, the value is meant to be the token returned by SkillTrack's own API, so the practical risk looks low. This is a judgement, not a test result. No code was changed.
