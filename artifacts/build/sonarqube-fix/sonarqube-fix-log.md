# SonarQube Fix Log — round 2

**Scan**: 2026-12-09T09:52:41+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-bcf4a6b6 | `frontend/src/pages/admin/AdminCourses.jsx` | 91 | `javascript:S9383` | Fixed | Delete confirm handler is now async and awaits `run(...)` instead of `void run(...)`; behaviour unchanged. |

## Test changes
None.
