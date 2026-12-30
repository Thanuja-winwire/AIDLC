# SkillTrack Unit of Work Plan

## Proposed decomposition

The approved execution plan sets two units:

| Unit | Responsibility |
|---|---|
| `skilltrack-api` | FastAPI service: sign-in, role-based access, business rules, persistence, seed data |
| `skilltrack-web` | React/TypeScript app: role-specific screens that call the API |

All 12 user stories need both units: the API enforces the rules and the web app provides the screens.

## Generation steps

- [ ] Generate the unit definitions and responsibilities (`unit-of-work.md`)
- [ ] Document the code organization in `unit-of-work.md`
- [ ] Generate the dependency matrix (`unit-of-work-dependency.md`)
- [ ] Map all 12 stories to units (`unit-of-work-story-map.md`)
- [ ] Validate unit boundaries and dependencies
- [ ] Confirm every story is assigned

## Decisions already settled

Story grouping (by role), technology stack, and the split into an API and a web app come from the approved stories, requirements, and execution plan. Team ownership and separate scaling are not asked about: the requirements describe a small local MVP with no such needs.

## Question 1
How should the two units run when the app is used outside development?

A) As two separate apps: the web app and the API each run on their own (Recommended, matches the approved plan)

B) As one app: the API also serves the built web pages

X) Other (please describe after [Answer]: tag below)

[Answer]: A) As two separate apps: the web app and the API each run on their own (Recommended, matches the approved plan)

## Question 2
In what order should the units be built?

A) API first, then the web app against the finished API (Recommended)

B) Agree the API contract first, then build both side by side

X) Other (please describe after [Answer]: tag below)

[Answer]: A) API first, then the web app against the finished API (Recommended)
