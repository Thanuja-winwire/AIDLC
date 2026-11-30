# Execution Plan

## What We'll Build
A web platform where customers register purchased products and track warranties, submit service requests, and follow repairs; admins assign technicians and schedule repairs; technicians update work and log replacement parts. Full service history is kept per product and customer.

## Key Features
- Role-based access (Admin, Customer, Technician) with JWT login
- Product registration with automatic warranty expiry and status
- Service requests with a role-restricted lifecycle and status history
- Manual technician assignment and repair scheduling by Admin
- Replacement parts log per request
- Service history and admin overview with filters

## Development Approach
We'll develop this as a single unit:
1. **Warranty Service Platform** - Spring Boot REST API, React frontend and PostgreSQL schema, delivered together

## Success Criteria
- All three roles can complete their core flows end to end
- Warranty calculation, lifecycle rules and access control covered by tests
- Polished, responsive UI with designed empty, loading and error states

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs.md approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — three personas with distinct workflows benefit from acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — single cohesive unit, no decomposition needed

### Design
- [x] Application Architecture — `design:app_architecture` — required — define backend modules, API and frontend structure
- [x] Functional Design — `design:functional_design` — required — warranty rules, lifecycle transitions, access rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — NFRs already captured in specs; small to moderate scale
- [ ] NFR Design — `design:nfr_design` — optional — standard JWT/BCrypt patterns suffice
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — single deployable backend and frontend, no special infrastructure
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs provided

### Build
- [x] Code Generation — `build:code_generation` — required — generate backend and frontend code
- [x] Build and Test — `build:build_and_test` — required — build, run and test instructions

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — execute tests and report coverage

### Release
- [x] Operations — `release:operations` — optional — deployment and runbook for the platform
