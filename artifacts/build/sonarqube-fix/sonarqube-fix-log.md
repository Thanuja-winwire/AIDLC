# SonarQube Fix Log — round 1

**Scan**: 2026-12-09T09:43:35+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-bcf4a6b6 | `frontend/src/pages/admin/AdminCourses.jsx` | 91 | `javascript:S9383` | Fixed | Marked the floating `run(...)` promise as intentionally ignored with `void` (errors are already handled inside `run`). |

## Test changes
None.
