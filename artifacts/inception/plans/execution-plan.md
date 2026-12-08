# Execution Plan

## What We'll Build
A laundry management web application for a single laundry business. It handles customer registration, orders, pickup and delivery scheduling, service pricing, order status tracking, manual payment recording, customer feedback and delivery assignments. It has four roles: Admin, Staff, Delivery Partner and Customer.

## Key Features
- Role-based login (Admin, Staff, Delivery Partner, Customer) and customer self-registration
- Service catalog and pricing managed by Admin
- Orders with line items, pickup and delivery slots, and a status lifecycle with history
- Manual delivery partner assignment and a task view for partners
- Manual payment recording with Unpaid, Partially Paid and Paid states
- Customer feedback (rating and comment) and an Admin dashboard

## Development Approach
We'll develop this in 2 units:
1. **Backend API** — FastAPI service with the data model, authentication, role checks and all business endpoints
2. **Frontend Web App** — React app with role-specific screens that calls the backend API

## Success Criteria
- All four roles can complete their main flows end to end
- Server-side role enforcement on every endpoint
- Polished, responsive UI with empty, loading and error states
- Automated backend tests for core flows, and local setup instructions

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs.md approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — four personas with distinct flows and acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — separate backend and frontend units

### Design
- [x] Application Architecture — `design:app_architecture` — required — defines components, API surface and the data model
- [x] Functional Design — `design:functional_design` — required — order lifecycle, pricing and payment-state rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — security extension not enabled; basics are covered in specs
- [ ] NFR Design — `design:nfr_design` — optional — no special NFR patterns needed
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — local run with SQLite; no cloud deployment required
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs provided

### Build
- [x] Code Generation — `build:code_generation` — required — generate backend and frontend code
- [x] Build and Test — `build:build_and_test` — required — build, run and test instructions

### Verify
- [x] Final Verify — `verify:quality_assurance` — optional — full test run on merged code

### Release
- [ ] Operations — `release:operations` — optional — local-run application; no deployment target requested
- [ ] Deployment — `release:deployment` — optional — no deployment target requested
