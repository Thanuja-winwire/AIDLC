# Execution Plan

## What We'll Build
A web application where each signed-in user records important decisions, compares options using weighted criteria, saves the final choice and later reviews how it turned out.

## Key Features
- Private accounts with email and password
- Decisions with options, pros and cons
- Weighted criteria, ratings and a side-by-side comparison
- Final decision record that preserves the scoring as it was
- Outcome reviews, with due and overdue ones highlighted

## Development Approach
We'll develop this in 2 units, in this order:
1. **Backend API**: accounts, data storage, scoring, decision and review rules
2. **Web App**: the screens for recording, comparing, deciding and reviewing

## Success Criteria
- A user can complete the full flow from creating a decision to reviewing its outcome
- Scores equal the sum of weight times rating
- No user can access another user's data
- Automated tests cover scoring, ownership checks and the decide-and-review flow

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — new project, no existing code
- [x] Requirements Analysis — completed — requirements approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — new user-facing product; stories give each screen clear acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — separate backend and web app need a defined boundary and build order

### Design
- [x] Application Architecture — `design:app_architecture` — required — new components and the contract between web app and API
- [x] Functional Design — `design:functional_design` — required — data model, scoring, decision status and access rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — security and performance needs are already stated in the requirements
- [ ] NFR Design — `design:nfr_design` — optional — standard practices are sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — runs locally; no cloud provider specified
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma design was provided

### Build
- [x] Code Generation — `build:code_generation` — required — build both units
- [x] Build and Test — `build:build_and_test` — required — instructions to build, start and test the application

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — run tests and measure coverage

### Release
- [ ] Operations — `release:operations` — optional — no hosted environment to operate
- [ ] Deployment — `release:deployment` — optional — local use only; tick if you want it hosted
