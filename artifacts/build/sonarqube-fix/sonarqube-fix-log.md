# SonarQube Fix Log — round 1

**Scan**: 2026-12-02T06:29:57+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-97d4aa8c | `backend/app/schemas.py` | 162 | `python:S8396` | Fixed | `reservation_id` now `= None` |
| SQ-97d4aa8c-2 | `backend/app/schemas.py` | 164 | `python:S8396` | Fixed | `exit_time` now `= None` |
| SQ-97d4aa8c-3 | `backend/app/schemas.py` | 165 | `python:S8396` | Fixed | `fee_amount` now `= None` |
| SQ-97d4aa8c-4 | `backend/app/schemas.py` | 177 | `python:S8396` | Fixed | `session_id` now `= None` |
| SQ-97d4aa8c-5 | `backend/app/schemas.py` | 178 | `python:S8396` | Fixed | `violation_id` now `= None` |
| SQ-9ac6cc2e | `frontend/src/components/ui.tsx` | 23 | `typescript:S9383` | Fixed | `run()` in useEffect marked `void run()` |
| SQ-2b30acc2 | `frontend/src/components/ui.tsx` | 128 | `typescript:S6848` | Fixed | Modal backdrop given `role="presentation"`. Escape and the Close button remain the keyboard paths. |
| SQ-73fd7120 | `frontend/src/pages/Areas.tsx` | 23 | `typescript:S9383` | Fixed | `void areas.reload()` |
| SQ-73fd7120-2 | `frontend/src/pages/Areas.tsx` | 24 | `typescript:S9383` | Fixed | `void slots.reload()` |
| SQ-73fd7120-3 | `frontend/src/pages/Areas.tsx` | 101 | `typescript:S9383` | Fixed | `void` on reload calls in `onDone` |
| SQ-73fd7120-4 | `frontend/src/pages/Areas.tsx` | 103 | `typescript:S9383` | Fixed | `void` on reload calls in `onDone` |
| SQ-73fd7120-5 | `frontend/src/pages/Areas.tsx` | 103 | `typescript:S9383` | Fixed | `void` on reload calls in `onDone` |
| SQ-001d3c80 | `frontend/src/pages/Reservations.tsx` | 18 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-001d3c80-2 | `frontend/src/pages/Reservations.tsx` | 58 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-d1e7ff89 | `frontend/src/pages/Sessions.tsx` | 27 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-d1e7ff89-2 | `frontend/src/pages/Sessions.tsx` | 87 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-d1e7ff89-3 | `frontend/src/pages/Sessions.tsx` | 88 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-c510483f | `frontend/src/pages/Users.tsx` | 21 | `typescript:S9383` | Fixed | `void reload()` |
| SQ-c510483f-2 | `frontend/src/pages/Users.tsx` | 77 | `typescript:S9383` | Fixed | `void reload()` |
| SQ-d54eaecc | `frontend/src/pages/Vehicles.tsx` | 25 | `typescript:S9383` | Fixed | `void vehicles.reload()` |
| SQ-d54eaecc-2 | `frontend/src/pages/Vehicles.tsx` | 73 | `typescript:S9383` | Fixed | `void vehicles.reload()` |
| SQ-32014acc | `frontend/src/pages/Violations.tsx` | 23 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-32014acc-2 | `frontend/src/pages/Violations.tsx` | 67 | `typescript:S9383` | Fixed | `void list.reload()` |
| SQ-32014acc-3 | `frontend/src/pages/Violations.tsx` | 68 | `typescript:S9383` | Fixed | `void list.reload()` |

## Test changes
None.
