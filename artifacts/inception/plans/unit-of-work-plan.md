# Unit of Work Plan

## Proposed Units (from the approved execution plan)

| Order | Unit | Responsibility |
|---|---|---|
| 1 | Backend API (`backend-api`) | Accounts, data storage, scoring, decision and review rules, ownership checks |
| 2 | Web App (`web-app`) | Screens for recording, comparing, deciding and reviewing |

The Web App depends on the Backend API. The API does not depend on the Web App.

## Generation Steps

- [ ] Generate the unit definitions and responsibilities (`unit-of-work.md`)
- [ ] Document how the code is organised (in `unit-of-work.md`)
- [ ] Generate the dependency matrix (`unit-of-work-dependency.md`)
- [ ] Map stories to units (`unit-of-work-story-map.md`)
- [ ] Check unit boundaries and dependencies
- [ ] Check that all 10 stories are assigned

## Decisions Not Needing a Question

- **Team ownership:** no team split is described, so the units are a build order rather than separate team boundaries.
- **Scaling:** the app runs locally, so neither unit has separate scaling needs.
- **Business domain:** there is one domain (decision tracking), so units are split by technical layer.

## Questions

## Question 1
Most stories need both the API and a screen. How should they be mapped to units?

A) Map each story to both units, listing what each one delivers (Recommended)

B) Give each story one primary unit, and note the other as supporting

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Map each story to both units, listing what each one delivers (Recommended)

## Question 2
How should the code be organised?

A) One repository with separate `backend` and `frontend` folders, each with its own setup (Recommended)

B) One repository set up as a shared workspace, with a common package for types used by both units

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One repository with separate `backend` and `frontend` folders, each with its own setup (Recommended)

## Question 3
How should the finished app run on your computer?

A) As two processes, the API and the web app, started separately (Recommended for development)

B) As one process, with the API also serving the built web app

C) Other (please describe after [Answer]: tag below)

[Answer]: A) As two processes, the API and the web app, started separately (Recommended for development)
