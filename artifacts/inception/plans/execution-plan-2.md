# Execution Plan — Version 2

## What We'll Build

SkillTrack — a web-based employee skill management product where employees manage skills and training progress, managers assign programs and review team capability, and administrators maintain the organisation, catalog, and users. Version 2 adds a skill gap analysis dashboard that compares employee skills with the requirements of their job role.

## Key Features

- Role-based sign-in (Employee, Manager, Administrator)
- Skills profiles and organisation-wide skills catalog
- Training program catalog, assignments, and progress tracking
- Admin management of departments, employees, programs, and skills
- Polished responsive web UI backed by a Python REST API
- *(New)* Job roles with required skills and minimum levels, assigned to employees by administrators
- *(New)* Skill gap dashboard: own gaps, direct reports' gaps for managers, everyone's for administrators, with summaries
- *(New)* Training suggestions for each gap, which managers can assign to direct reports

## Development Approach

We keep the same **2 units** and extend both, API first:

1. **skilltrack-api** — FastAPI service. Adds job roles and requirements, job role assignment, gap calculation, scoped gap and summary access, program suggestions, demo data, and the upgrade of an existing version 1 database.
2. **skilltrack-web** — React/TypeScript SPA. Adds job role administration, job role assignment on employees, and the dashboard screens.

The version 2 code starts as a copy of the current code, including the SonarQube fixes.

## Success Criteria

- All three roles complete the version 1 and version 2 flows end to end in the browser
- An administrator can define and assign a job role, the dashboard shows the correct gaps, and a manager can assign a suggested program
- Nobody can see gaps outside their permitted scope
- An existing version 1 database keeps its data after the upgrade
- Version 1 features keep working
- API and web tests pass in CI

## Risks

| Risk | How it is handled |
|---|---|
| Upgrading an existing database: creating missing tables does not add columns to existing ones | Design chooses the upgrade approach; tests cover upgrading a version 1 database |
| Deleting a skill or job role that is in use | Design defines the refusal rules |
| Gaps shown to the wrong people | Access checks in the API, with tests for each access role |
| The web app's Functional Design documents were never written in version 1 | Functional Design writes them for version 2, covering existing and new screens |
| SonarQube fixes have not been re-scanned, and the demo password finding is still open | The version 2 Verify run scans the code that includes the fixes; the open finding stays until you decide on it |

## Workflow Visualization

```mermaid
flowchart LR
  subgraph done [Completed]
    RA[Requirements]
  end
  WP[Workflow Planning]
  US[User Stories]
  UG[Units Generation]
  AD[App Architecture]
  FD[Functional Design]
  CG[Code Generation]
  BT[Build and Test]
  QA[Quality Assurance]
  DP[Deployment]
  RA --> WP --> US --> UG --> AD --> FD --> CG --> BT --> QA --> DP
```

**Text alternative:** Inception (requirements, planning, user stories, units) → Design (app architecture, functional design) → Build (code generation, build and test) → Verify (quality assurance) → Release (deployment).

## Time Estimation

These are rough AI generation times only. Your reviews and pipeline runs are extra.

| Stage | Status | Estimated Time |
|-------|--------|----------------|
| Requirements Analysis | COMPLETED | — |
| User Stories | EXECUTE | ~1 min |
| Units Generation | EXECUTE | ~1 min |
| Application Architecture | EXECUTE | ~2 min |
| Functional Design (2 units) | EXECUTE | ~3 min |
| Code Generation (2 units) | EXECUTE | ~8 min |
| Build and Test | EXECUTE | ~1 min |
| Quality Assurance | EXECUTE | ~2 min |
| Deployment | EXECUTE | ~1 min |
| **TOTAL (remaining)** | | **~19 min** |

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)

- [x] Workspace Detection — completed — existing SkillTrack version 1 application
- [x] Workflow Type Selection — completed — Simple workflow
- [x] Requirements Analysis — completed — version 2 requirements approved

### Inception

- [x] User Stories — `inception:user_stories` — optional — new flows for all three access roles need stories and acceptance criteria
- [x] Units Generation — `inception:units_generation` — required — same two units; new stories must be mapped to them

### Design

- [x] Application Architecture — `design:app_architecture` — required — new data, API routes, and screens
- [x] Functional Design — `design:functional_design` — required — gap calculation, access scope, delete and upgrade rules, dashboard behaviour
- [ ] NFR Requirements — `design:nfr_requirements` — optional — covered in the requirements
- [ ] NFR Design — `design:nfr_design` — optional — existing patterns are sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — no infrastructure change
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma source; follow the existing visual style

### Build

- [x] Code Generation — `build:code_generation` — required — extend API and web units in the version 2 code
- [x] Build and Test — `build:build_and_test` — required — add upgrade, access scope, and dashboard checks

### Verify

- [x] Quality Assurance — `verify:quality_assurance` — required — run version 1 and version 2 tests against the version 2 code

### Release

- [ ] Operations — `release:operations` — optional — ops runbooks remain deferred
- [ ] Deployment — `release:deployment` — required — minimal release guidance, including the database upgrade
