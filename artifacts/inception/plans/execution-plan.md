# Execution Plan

## What We'll Build
A CRM web application where Admins and Sales Executives manage customers, leads, a sales pipeline, follow-up reminders and customer interactions, and view sales performance reports.

## Key Features
- Secure login with Admin and Sales Executive roles; executives see only their own records
- Customer and lead management, including lead-to-customer conversion
- Kanban sales pipeline with configurable stages and stage history
- In-app follow-up reminders (due today and overdue)
- Interaction timeline per customer and lead
- Performance reports with date filters, charts and CSV export
- Admin user management and a role-aware dashboard

## Development Approach
We'll develop this as a single unit (one codebase with a FastAPI backend and a React frontend):
1. **CRM Application** — API, data model, authorization and the React UI

## Success Criteria
- All functional requirements in the specification are implemented
- Role-based data access is enforced on the server
- Automated tests cover auth, access control and core flows
- The application builds and runs locally with a seeded Admin user

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specification approved

### Inception
- [ ] User Stories — `inception:user_stories` — optional — two personas (Admin, Sales Executive) and user-facing features need acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — single cohesive application, no decomposition needed

### Design
- [x] Application Architecture — `design:app_architecture` — required — defines components, API layers and the frontend/backend structure
- [x] Functional Design — `design:functional_design` — required — defines data model, pipeline rules and access control logic
- [ ] NFR Requirements — `design:nfr_requirements` — optional — NFRs are already covered in the specification
- [ ] NFR Design — `design:nfr_design` — optional — standard patterns (JWT, pagination) are sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — local deployment with SQLite, no cloud resources
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs requested

### Build
- [x] Code Generation — `build:code_generation` — required — implements the application
- [x] Build and Test — `build:build_and_test` — required — build and test instructions

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — runs the tests and checks coverage

### Release
- [ ] Operations — `release:operations` — optional — deployment is out of scope for this simple local build
