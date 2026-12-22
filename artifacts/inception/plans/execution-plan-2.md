# Execution Plan (Version 2)

## What We'll Build
The Meridian Learning Portal: a web application where Learners take courses and earn certificates, Instructors build courses and follow learner progress, and Administrators manage users and courses. Version 2 adds a public page where anyone with a certificate ID can confirm a learner's completion, without signing in.

## Key Features
- Email and password sign-in, learner self-registration and role-based access
- Courses with ordered lessons (text and video links) and auto-graded multiple-choice quizzes
- Course catalog, enrollment and progress tracking
- Downloadable PDF certificates once all lessons are complete and every quiz is passed
- Instructor progress reporting and administrator management of users and courses
- **New:** public certificate verification by typed ID or direct link, with a limit on repeated lookups
- **New:** the verification page's web address printed on new PDF downloads

## Development Approach
We keep the same 2 units and add to the version 1 code, API first:
1. **Portal API**: adds the public lookup, the lookup limit, the address on the certificate PDF and a configuration setting for that address
2. **Portal Web**: adds the public verification page

## Change Impact
- **User-facing:** one new page that needs no sign-in, and one new line on the certificate PDF
- **API:** one new public endpoint; existing sign-in and role rules stay as they are
- **Data:** design confirms that certificates keep the issued name and title, and remain after a course is removed
- **Risk:** medium, because this is the first public route that returns learner information

## Success Criteria
- The version 1 journeys still work end to end
- A valid certificate ID shows only the learner name, course title, completion date and certificate ID
- An unknown ID shows "certificate not found", and repeated lookups are limited
- Certificates stay valid after a learner is deactivated or a course is unpublished or removed
- Automated tests cover the verification lookup and the lookup limit alongside the version 1 rules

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
- [x] Workspace Detection — completed — existing version 1 portal
- [x] Requirements Analysis — completed — version 2 specification approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — adds a visitor with no account and acceptance criteria for verification
- [x] Units Generation — `inception:units_generation` — required — map the new story to the two existing units

### Design
- [x] Application Architecture — `design:app_architecture` — required — new public endpoint and page in the contract between web app and API
- [x] Functional Design — `design:functional_design` — required — verification, lookup limit and certificate validity rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — privacy and lookup protection are stated in the specification
- [ ] NFR Design — `design:nfr_design` — optional — the lookup limit is covered in functional design
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — no new infrastructure planned; hosting is decided in Release
- [ ] Figma Designs — `design:figma_designs` — optional — no designs were provided

### Build
- [x] Code Generation — `build:code_generation` — required — adds the feature to both units
- [x] Build and Test — `build:build_and_test` — required — update build, run and test instructions

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — test the new feature and rerun version 1 tests

### Release
- [x] Operations — `release:operations` — optional — runbook including the verification address and lookup limit
- [x] Deployment — `release:deployment` — optional — choose a hosting target and deploy
