# SkillTrack Application Architecture — Version 2

## Overview

SkillTrack has two separately run units with a one-way dependency. Version 2 adds job roles and a skill gap analysis dashboard to both. No new unit or technology is added.

| Unit | Stack | Role |
|---|---|---|
| `skilltrack-api` | Python 3.11+, FastAPI, SQLAlchemy, SQLite | Authentication, authorization, business rules, data, gap calculation |
| `skilltrack-web` | React, TypeScript, Vite, Tailwind CSS | Access-role-based screens; no authoritative business rules |

## Key decisions

| Decision | Choice |
|---|---|
| Employee features | Every signed-in user has them; the access role adds more |
| Web session | Token kept for the browser tab session; refresh keeps it, closing the tab signs out |
| API layering | Routes -> services -> models, no repository layer |
| Authorization | Access role and active state read from the database on each request |
| Job role storage *(new)* | A separate table holds each user's job role; existing tables are not changed |
| Dashboard layout *(new)* | One "Skill gaps" menu item with My gaps, Team and Organisation views, showing only those the user may open |
| Job role assignment *(new)* | In the existing add and edit employee form |
| Gap results *(new)* | Calculated by the API on each request and never stored |

## Components

**API**: Core, Auth, Employees, Departments, Skills Catalog, Skill Profiles, Programs, Assignments, Team, Job Roles, Skill Gap Analysis, Seed.

**Web**: API Client, Auth, App Shell, UI Kit, My Development, Team, Skill Gaps, Administration.

Responsibilities are in `components-2.md`.

## Interfaces

The REST endpoints, shared types and error format in `component-methods-2.md` are the single contract between the units. The web app keeps all paths in its API Client.

Version 2 adds nine endpoints: four for job roles under `/api/admin/job-roles` and five for gaps under `/api/skill-gaps`. Existing paths do not change. `UserOut` and the employee requests gain the job role.

## Services and dependencies

Services own business rules and transactions (see `services-2.md`). Dependencies have no cycles (see `component-dependency-2.md`).

## Upgrading a version 1 database

The API already creates any missing tables when it starts. Version 2 uses only new tables (`job_roles`, `job_role_skills`, `user_job_roles`), so:

1. Stop the version 1 API and back up the database file.
2. Start the version 2 API with the same `DATABASE_URL`. The three tables are created before it serves requests.
3. Existing records are untouched. Everyone starts with no job role.
4. Optionally run the demo seed to add sample job roles.

No upgrade command or migration tool is needed. A later change to an existing table's columns would need one. These steps go in the setup README.

## Security

- The team views use the same direct-report check as version 1.
- Organisation views and job role management are for administrators only.
- "My gaps" takes the person from the session, never from the request.

## Story coverage

| Stories | API components | Web components |
|---|---|---|
| US-01 | Auth | Auth, App Shell |
| US-02 to US-05 | Skill Profiles, Programs, Assignments | My Development |
| US-06 to US-08 | Team, Assignments, Skill Profiles | Team |
| US-09 to US-12 | Departments, Employees, Skills Catalog, Programs | Administration |
| US-13 | Skill Gap Analysis | Skill Gaps, App Shell |
| US-14, US-15 | Skill Gap Analysis, Team, Assignments | Skill Gaps |
| US-16 | Job Roles, Skills Catalog | Administration |
| US-17 | Employees, Job Roles | Administration |
| US-18 | Skill Gap Analysis | Skill Gaps |

## Open items for Functional Design

- Whether an assigned program that has since been made inactive is still shown under a gap.
- How common gaps are ordered and how many are shown.
- How the demo seed treats existing accounts when it adds job roles.
- Which error a job role gets when the same skill is listed twice.
