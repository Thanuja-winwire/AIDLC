# Execution Plan

## What We'll Build
The Meridian Learning Portal: a web application where Learners take courses and earn certificates, Instructors build courses and follow learner progress, and Administrators manage users and courses.

## Key Features
- Email and password sign-in, learner self-registration and role-based access
- Courses with ordered lessons (text and video links) and auto-graded multiple-choice quizzes
- Course catalog, enrollment and progress tracking
- Downloadable PDF certificates once all lessons are complete and every quiz is passed
- Instructor progress reporting and administrator management of users and courses

## Development Approach
We'll develop this in 2 units, API first so the web app is built against a real contract:
1. **Portal API** — Node.js (Express) and PostgreSQL: accounts, access rules, courses, quizzes, progress, certificates and reporting
2. **Portal Web** — React (TypeScript): the Learner, Instructor and Administrator screens

## Success Criteria
- The learner, instructor and administrator journeys work end to end
- No user can reach pages or data outside their role
- A certificate is issued only when all lessons are complete and all quizzes are passed
- Automated tests cover access control, grading, progress and certificate eligibility

## Workflow Overview

```mermaid
flowchart LR
    P["Planning"] --> S["User stories and units"]
    S --> D["Design"]
    D --> B["Build"]
    B --> V["Verify"]
    V --> R["Release"]
```

Text alternative: Planning, then user stories and units, Design, Build, Verify and Release.

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — new project
- [x] Requirements Analysis — completed — minimal depth, specification approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — three user roles with distinct journeys that need acceptance criteria
- [x] Units Generation — `inception:units_generation` — required — separate API and web app

### Design
- [x] Application Architecture — `design:app_architecture` — required — new components and the contract between web app and API
- [x] Functional Design — `design:functional_design` — required — access, grading, progress and certificate rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — quality needs are already stated in the specification
- [ ] NFR Design — `design:nfr_design` — optional — standard security and performance practices are sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — runs locally; hosting is decided in Release
- [ ] Figma Designs — `design:figma_designs` — optional — no existing designs were provided

### Build
- [x] Code Generation — `build:code_generation` — required — implements both units
- [x] Build and Test — `build:build_and_test` — required — build, run and test instructions

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — run tests and check coverage

### Release
- [x] Operations — `release:operations` — optional — runbook for running the portal
- [x] Deployment — `release:deployment` — optional — choose a hosting target and deploy
