# SonarQube Summary (Version 2, report only)

- **Quality gate:** OK
- **Verdict:** PASS (no high or blocker issue)
- **Issues:** 1 (medium)
- **Coverage:** 92.3%
- **Duplication:** 0.0%
- **Lines of code:** 4527
- **Analysis time:** 2026-12-30T08:58:05+0000
- **Dashboard:** https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-skill-track-a26744d0&branch=master

The scan covered the version 2 code. The dashboard labels the branch `master` because the scan is published to the SonarQube project's main branch.

## Issues
| Severity | File | Line | Rule | Finding |
|---|---|---|---|---|
| Medium | `api/app/config.py` | 14 | `python:S2068` | Possible hard-coded password |

## Note on the remaining finding
Line 14 is the default password for the demo accounts, used when `DEMO_PASSWORD` is not set. Anyone who can read the code knows it, so do not run the demo seed on a system with real data unless you set your own password. No code was changed.

## Compared with version 1
The version 1 scan reported 5 issues (1 high, 4 medium). Four are no longer reported:
- Unsanitized input written to browser storage (high).
- Three regular expressions that could backtrack excessively.
