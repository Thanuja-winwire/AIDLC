# Execution Plan

## What We'll Build
The Meridian Learning Portal: a Learning Management System where Learners browse, enroll in and complete courses and earn certificates, Instructors author courses and monitor learners, and Administrators manage users and courses.

## Key Features
- Email/password sign-in with role-based access (Learner, Instructor, Administrator)
- Course catalog, enrollment, lessons, and progress tracking
- Auto-graded multiple-choice assessments with retakes
- PDF completion certificates with unique IDs
- Instructor course/lesson/assessment authoring and learner progress views
- Admin user and course management with platform totals

## Development Approach
We'll develop this in 2 units:
1. **Backend API** — FastAPI service: auth, RBAC, courses, lessons, enrollment, progress, assessments, certificates (PDF), admin
2. **Frontend Web App** — React app with learner, instructor and admin experiences, polished UI states

## Success Criteria
- All three roles can complete their primary flows end to end
- Certificate is issued and downloadable as PDF after lessons and assessment pass
- Frontend connects to backend locally without manual wiring
- Automated tests cover auth, enrollment, progress, grading and certificate issuance

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — three personas with distinct user-facing flows
- [x] Units Generation — `inception:units_generation` — optional — separate backend and frontend units

### Design
- [x] Application Architecture — `design:app_architecture` — required — new backend and frontend components
- [x] Functional Design — `design:functional_design` — required — business rules for progress, grading, certificate issuance
- [ ] NFR Requirements — `design:nfr_requirements` — optional — standard practices sufficient for Simple build
- [ ] NFR Design — `design:nfr_design` — optional — standard practices sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — deployment infrastructure out of scope
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs requested

### Build
- [x] Code Generation — `build:code_generation` — required — implement both units
- [x] Build and Test — `build:build_and_test` — required — instructions for install, compile, boot and exercise flows

### Verify
- [x] Final Verify — `verify:quality_assurance` — optional — run full suite on merged code

### Release
- [ ] Operations — `release:operations` — optional — deployment infrastructure out of scope
- [ ] Deployment — `release:deployment` — optional — deployment out of scope

## Risks
- Open self-selection of the Administrator role at registration is an accepted risk per the requester.
