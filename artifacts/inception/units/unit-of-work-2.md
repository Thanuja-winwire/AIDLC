# SkillTrack Units of Work — Version 2

## Decomposition decisions

| Topic | Decision |
|---|---|
| Units | Two: `skilltrack-api` and `skilltrack-web` (unchanged) |
| Running outside development | Two separate apps, each run on its own |
| Build order | API first, then the web app against the finished API |
| Skill gap dashboard | Part of the two existing units, not a new unit |

## Unit 1: `skilltrack-api`

**Type**: Service (Python 3.11+, FastAPI, SQLAlchemy, SQLite for development)

**Responsibilities**
- Sign-in with hashed passwords and JWT bearer tokens
- Role-based and team-scoped authorization on every sensitive operation
- Business rules: assignments, progress status, deletion and deactivation guards
- Persistence of employees, departments, skills, training programs, skill profiles, and assignments
- REST JSON API with an OpenAPI description
- Database setup and demo seed data for all three roles
- *(New)* Job roles and their required skills, with minimum levels
- *(New)* Assigning, changing, and removing an employee's job role
- *(New)* Gap calculation, team and organisation summaries, and program suggestions
- *(New)* Limiting gap visibility to own, direct reports, or everyone, by access role
- *(New)* Guards on deleting a skill or job role that is in use
- *(New)* Upgrading a version 1 database without losing data
- *(New)* Sample job roles in the demo data, showing both met skills and gaps

**Logical modules**: authentication, employees, departments, skills catalog, skill profiles, training programs, assignments and progress, team view, *(new)* job roles, *(new)* skill gap analysis.

## Unit 2: `skilltrack-web`

**Type**: Application (React, TypeScript, Vite, Tailwind CSS)

**Responsibilities**
- Sign-in, session handling, and role-specific navigation
- Employee screens: skills profile, training catalog, my training, progress summary
- Manager screens: team list, training assignment, team member review
- Administrator screens: employees, departments, skills catalog, training programs
- Loading, empty, and error states, with a responsive layout
- *(New)* Skill gap dashboard: own gaps for every user, direct reports for managers, everyone for administrators
- *(New)* Team and organisation summaries, and assigning a suggested program (managers)
- *(New)* Administrator screens for job roles and for assigning them to employees
- *(New)* Gaps marked with text or an icon, not colour alone

The web app holds no authoritative business rules. The API enforces them, including the gap calculation and who can see whose gaps, and the web app presents the results.

## Code organization

Version 2 code is written in `code/v2/`, which starts as a copy of the current `code/` folder. Version 1 stays where it is. The layout inside is unchanged:

```text
code/v2/
+-- README.md          (setup, run, and upgrade instructions for both units)
+-- .gitignore
+-- api/               (skilltrack-api)
|   +-- app/           (routes, services, models, schemas, auth)
|   +-- tests/
|   +-- requirements.txt
+-- web/               (skilltrack-web)
    +-- src/           (pages, components, API client, auth)
    +-- package.json
    +-- vite.config.ts
```

## Running the units

- **Development**: each unit runs its own server, and the Vite dev proxy forwards API calls to the API.
- **Outside development**: the API runs as one process and the built web files are served separately. The web app needs a configurable API address, and the API needs a configurable list of allowed web origins (CORS).
- **Upgrading from version 1**: the existing database is upgraded before the version 2 API serves requests. Design settles how, and the setup README documents it.
