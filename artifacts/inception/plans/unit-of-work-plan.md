# Unit of Work Plan

The CRM is planned as a single unit (one codebase, FastAPI backend plus React frontend). User Stories were skipped, so the story map will trace to specification features instead.

## Steps
- [ ] Generate `unit-of-work.md` with the unit definition, modules and code organization
- [ ] Generate `unit-of-work-dependency.md` with the dependency matrix
- [ ] Generate `unit-of-work-story-map.md` mapping specification features to the unit
- [ ] Validate unit boundaries and confirm every feature is assigned

## Questions

## Question 1
How should the code be organized inside the single unit?

A) One repository with `backend/` and `frontend/` folders under `code/`, deployed together locally (Recommended)

B) Backend only serves the built frontend as static files from one folder

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One repository with `backend/` and `frontend/` folders under `code/`, deployed together locally (Recommended)

## Question 2
Should the backend be split into logical modules?

A) Yes, one module per domain: auth/users, customers, leads, pipeline, reminders, interactions, reports (Recommended)

B) No, a flat structure with a few files

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, one module per domain: auth/users, customers, leads, pipeline, reminders, interactions, reports (Recommended)
