# Execution Plan

## What We'll Build
A web application for a laundry business that manages customers, orders, pickup/delivery scheduling, service pricing, order status, manual payments, customer feedback, and delivery assignments, with Admin, Staff, Delivery Partner and Customer roles.

## Key Features
- Role-based login (Admin, Staff, Delivery Partner, Customer) with customer self-registration
- Service catalog and pricing, with prices captured at order time
- Orders with line items, status workflow and status history
- Pickup/delivery time slots and manual delivery partner assignment
- Manual payment recording and payment status
- Customer feedback (rating and comment) on delivered orders

## Development Approach
We'll develop this in 2 units:
1. **Backend API** — FastAPI service: auth, RBAC, data model, orders, status, scheduling, assignments, payments, feedback, tests
2. **Frontend Web App** — React UI with role-specific screens, styled with designed empty/loading/error states

## Success Criteria
- All four roles can complete their core flows end to end
- Server-side role enforcement on every endpoint
- Automated tests pass for auth, orders, status, payments
- Polished, responsive UI

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — four user roles with distinct flows benefit from stories and acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — separate backend and frontend components

### Design
- [x] Application Architecture — `design:app_architecture` — required — new components (API, UI, data model) need definition
- [x] Functional Design — `design:functional_design` — required — order status, pricing and payment business rules
- [ ] NFR Requirements — `design:nfr_requirements` — optional — standard practices in specs are sufficient for Simple
- [ ] NFR Design — `design:nfr_design` — optional — no special NFR patterns needed
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — simple single-backend deployment, no cloud design needed
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs provided

### Build
- [x] Code Generation — `build:code_generation` — required — implement both units
- [x] Build and Test — `build:build_and_test` — required — instructions for build, run and test

### Verify
- [x] Final Verify — `verify:quality_assurance` — optional — run full suite on merged code; user still chooses Run or Skip

### Release
- [ ] Operations — `release:operations` — optional — deployment is simple and not requested
