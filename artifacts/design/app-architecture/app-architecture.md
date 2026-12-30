# SkillTrack Application Architecture

## Overview

SkillTrack has two separately run units with a one-way dependency.

| Unit | Stack | Role |
|---|---|---|
| `skilltrack-api` | Python 3.11+, FastAPI, SQLAlchemy, SQLite | Authentication, authorization, business rules, data |
| `skilltrack-web` | React, TypeScript, Vite, Tailwind CSS | Role-based screens; no authoritative business rules |

## Key decisions

| Decision | Choice |
|---|---|
| Employee features | Every signed-in user has them; role adds more |
| Web session | Token kept for the browser tab session; refresh keeps it, closing the tab signs out |
| API layering | Routes -> services -> models, no repository layer |
| Authorization | Role and active state read from the database on each request |

## Components

**API**: Core, Auth, Employees, Departments, Skills Catalog, Skill Profiles, Programs, Assignments, Team, Seed.

**Web**: API Client, Auth, App Shell, UI Kit, My Development, Team, Administration.

Responsibilities are in `components.md`.

## Interfaces

The REST endpoints, shared types and error format in `component-methods.md` are the single contract between the units. The web app keeps all paths in its API Client.

## Services and dependencies

Services own business rules and transactions (see `services.md`). Dependencies have no cycles (see `component-dependency.md`).

## Story coverage

| Stories | API components | Web components |
|---|---|---|
| US-01 | Auth | Auth, App Shell |
| US-02 to US-05 | Skill Profiles, Programs, Assignments | My Development |
| US-06 to US-08 | Team, Assignments, Skill Profiles | Team |
| US-09 to US-12 | Departments, Employees, Skills Catalog, Programs | Administration |

## Open items for Functional Design

- What happens to direct reports when a manager is deactivated or changes role.
- Whether an administrator can remove their own Administrator role.
- Whether any status change is allowed, including moving back from Completed.
