# Coverage Summary (Version 2)

| Area | Lines | Branches | Functions |
|---|---|---|---|
| API | 96.5% (1163/1205) | Not measured | Not measured |
| Web | 91.8% (2090/2277) | 85.5% (502/587) | 80.7% (155/192) |

SonarQube reports 92.3% overall, using its own calculation.

Compared with version 1, API line coverage rose from 94.7% and web line coverage fell from 93.3%, mainly because some new skill gap pages have no tests.

## API by area
| Area | Line coverage |
|---|---|
| Core modules | 96.0% |
| Routes | 98.1% |
| Services | 96.6% |

## Lowest-covered files
| File | Lines |
|---|---|
| `web/src/main.tsx` | 0% |
| `web/src/pages/gaps/SkillGapsLayout.tsx` | 6.3% |
| `web/src/pages/gaps/OrganisationMemberGapsPage.tsx` | 9.1% |
| `web/src/pages/gaps/OrganisationGapsPage.tsx` | 13.3% |
| `web/src/pages/admin/ProgramsPage.tsx` | 72.8% |
| `api/app/services/skills.py` | 81.1% |
| `web/src/pages/team/TeamMemberPage.tsx` | 82.1% |

API coverage comes from the unit tests only; the integration and upgrade steps are not included.
