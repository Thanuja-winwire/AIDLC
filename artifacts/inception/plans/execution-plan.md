# Execution Plan

## What We'll Build

SkillTrack — a web-based employee skill management product where employees manage skills and training progress, managers assign programs and review team capability, and administrators maintain the organization, catalog, and users.

## Key Features

- Role-based sign-in (Employee, Manager, Administrator)
- Skills profiles and organization-wide skills catalog
- Training program catalog, assignments, and progress tracking
- Admin management of departments, employees, programs, and skills
- Polished responsive web UI backed by a Python REST API

## Development Approach

We'll develop this in **2 units**:

1. **skilltrack-api** — FastAPI service: auth, RBAC, persistence, REST API for all MVP domains
2. **skilltrack-web** — React/TypeScript SPA: role-specific screens calling the API (Vite proxy for local dev)

## Success Criteria

- All three roles complete core MVP flows end-to-end in the browser
- API tests cover auth and primary domain operations; CI runs on the project branch
- Local dev starts API and web with documented defaults and connected proxy

## Workflow Visualization

```mermaid
flowchart LR
  subgraph done [Completed]
    WD[Workspace]
    WT[Workflow Type]
    RA[Requirements]
  end
  WP[Workflow Planning]
  UG[Units Generation]
  AD[App Architecture]
  FD[Functional Design]
  CG[Code Generation]
  BT[Build and Test]
  QA[Quality Assurance]
  WD --> WT --> RA --> WP --> UG --> AD --> FD --> CG --> BT --> QA
```

**Text alternative:** Inception (workspace, workflow type, requirements, planning, units) → Design (app architecture, functional design) → Build (code generation, build and test) → Verify (quality assurance).

## Time Estimation

| Phase | Status | Estimated Time |
|-------|--------|----------------|
| Requirements Analysis | COMPLETED | ~3 min |
| Workflow Planning | IN PROGRESS | ~2 min |
| Units Generation | EXECUTE | ~2 min |
| Application Architecture | EXECUTE | ~3 min |
| Functional Design (2 units) | EXECUTE | ~4 min |
| Code Generation (2 units) | EXECUTE | ~10 min |
| Build and Test | EXECUTE | ~4 min |
| Quality Assurance | EXECUTE | ~4 min |
| **TOTAL (remaining)** | | **~29 min** |

Target Simple workflow is under 20 minutes; remaining work may run slightly over — mandatory quality stages are not skipped.

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)

- [x] Workspace Detection — completed — greenfield SkillTrack request
- [x] Workflow Type Selection — completed — Simple workflow
- [x] Requirements Analysis — completed — web app, Python API + React, core MVP

### Inception

- [x] User Stories — `inception:user_stories` — optional — specs already capture roles, flows, and MVP scope at Simple depth
- [x] Units Generation — `inception:units_generation` — required — API and web client are separate deployable units

### Design

- [x] Application Architecture — `design:app_architecture` — required — new multi-component system; components and API boundaries needed
- [x] Functional Design — `design:functional_design` — required — per-unit business logic for API and UI flows
- [ ] NFR Requirements — `design:nfr_requirements` — optional — baseline NFRs captured in specs; dedicated stage skipped for Simple
- [ ] NFR Design — `design:nfr_design` — optional — standard patterns sufficient for MVP
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — local SQLite/dev only; no cloud topology in v1
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma source; UI from functional design

### Build

- [x] Code Generation — `build:code_generation` — required — implement API and web units
- [x] Build and Test — `build:build_and_test` — required — build instructions and test harness

### Verify

- [x] Quality Assurance — `verify:quality_assurance` — required — run tests and coverage in CI

### Release

- [ ] Operations — `release:operations` — optional — MVP focuses on local run; ops runbooks deferred
- [x] Deployment — `release:deployment` — required — register Verify CI pipeline and minimal release guidance on branch
