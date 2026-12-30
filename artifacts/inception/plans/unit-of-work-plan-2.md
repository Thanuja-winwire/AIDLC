# SkillTrack Unit of Work Plan — Version 2

## Proposed decomposition

The version 2 execution plan keeps the same two units and extends both:

| Unit | Responsibility | Added in version 2 |
|---|---|---|
| `skilltrack-api` | FastAPI service: sign-in, role-based access, business rules, persistence, seed data | Job roles and required skills, job role assignment, gap calculation, gap visibility rules, database upgrade, sample job roles |
| `skilltrack-web` | React/TypeScript app: role-specific screens that call the API | Skill gap dashboard, job role screens, job role assignment |

The dashboard does not need a third unit. It reads the skills, programs, assignments, and team relationships the API already holds.

All 18 user stories need both units: the API enforces the rules and the web app provides the screens.

## Generation steps

- [x] Update the unit definitions and responsibilities (`unit-of-work-2.md`)
- [x] Update the code organization for version 2 (`unit-of-work-2.md`)
- [x] Update the dependency matrix and integration points (`unit-of-work-dependency-2.md`)
- [x] Map all 18 stories to units (`unit-of-work-story-map-2.md`)
- [x] Validate unit boundaries and dependencies
- [x] Confirm every story is assigned

## Decisions carried from earlier versions

| Topic | Decision |
|---|---|
| Running outside development | Two separate apps: the web app and the API each run on their own |
| Build order | API first, then the web app against the finished API |

## New questions for version 2

None. The new feature fits within the existing two units, and the decisions above still apply.
