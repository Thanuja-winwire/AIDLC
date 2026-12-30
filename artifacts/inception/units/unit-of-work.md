# SkillTrack Units of Work

## Decomposition decisions

| Topic | Decision |
|---|---|
| Units | Two: `skilltrack-api` and `skilltrack-web` |
| Running outside development | Two separate apps, each run on its own |
| Build order | API first, then the web app against the finished API |

## Unit 1: `skilltrack-api`

**Type**: Service (Python 3.11+, FastAPI, SQLAlchemy, SQLite for development)

**Responsibilities**
- Sign-in with hashed passwords and JWT bearer tokens
- Role-based and team-scoped authorization on every sensitive operation
- Business rules: assignments, progress status, deletion and deactivation guards
- Persistence of employees, departments, skills, training programs, skill profiles, and assignments
- REST JSON API with an OpenAPI description
- Database setup and demo seed data for all three roles

**Logical modules**: authentication, employees, departments, skills catalog, skill profiles, training programs, assignments and progress, team view.

## Unit 2: `skilltrack-web`

**Type**: Application (React, TypeScript, Vite, Tailwind CSS)

**Responsibilities**
- Sign-in, session handling, and role-specific navigation
- Employee screens: skills profile, training catalog, my training, progress summary
- Manager screens: team list, training assignment, team member review
- Administrator screens: employees, departments, skills catalog, training programs
- Loading, empty, and error states, with a responsive layout

The web app holds no authoritative business rules. The API enforces them, and the web app presents the results.

## Code organization

```text
code/
+-- README.md          (setup and run instructions for both units)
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
