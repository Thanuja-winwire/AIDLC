# Execution Plan

## What We'll Build
A responsive web platform that connects restaurants and grocery stores, NGOs, and volunteers so surplus food reaches people instead of being wasted.

## Key Features
- Surplus food listings with quantity, expiry, pickup window and allergen notes
- Donation requests with donor approval and partial-quantity reservation
- Pickup scheduling, with self-pickup or volunteer delivery
- Volunteer delivery tasks that can be claimed, with no double-claiming
- Expiry tracking, with automatic expiry and "expiring soon" indicators
- In-app notifications
- Donation history with filters, and an admin dashboard

## Development Approach
We'll develop this as a single unit:
1. **Food Donation Platform** — React frontend and FastAPI backend on PostgreSQL, in one codebase

## Success Criteria
- All four roles (Donor, NGO, Volunteer, Admin) can complete their core flows end to end
- Concurrency-safe reservation and claiming
- A polished, responsive, accessible UI
- Tested, runnable codebase with API docs

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — four distinct personas with different workflows benefit from acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — single-unit codebase, no decomposition needed

### Design
- [x] Application Architecture — `design:app_architecture` — required — defines components, services and API layout
- [x] Functional Design — `design:functional_design` — required — defines the state machines for listings, requests and deliveries
- [ ] NFR Requirements — `design:nfr_requirements` — optional — NFRs already captured in specs
- [ ] NFR Design — `design:nfr_design` — optional — covered by functional design (transactions and row locks)
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — simple single-region deployment, handled in Release
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs requested

### Build
- [x] Code Generation — `build:code_generation` — required — implements the platform
- [x] Build and Test — `build:build_and_test` — required — build and test instructions

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — run tests and coverage

### Release
- [ ] Operations — `release:operations` — optional — deployment plan and runbook
