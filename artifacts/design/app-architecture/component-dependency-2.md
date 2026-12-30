# SkillTrack Component Dependencies — Version 2

## API dependency matrix

Every component uses Core. Every route component uses Auth guards.

| Component | Depends on |
|---|---|
| Auth | Core, User model |
| Employees | Departments and Job Roles (existence checks), Auth (password hashing) |
| Departments | User model (deletion guard) |
| Skills Catalog | UserSkill, ProgramSkill and JobRoleSkill models (deletion guard) |
| Skill Profiles | Skills Catalog |
| Programs | Skills Catalog, Assignment model (deletion guard) |
| Assignments | Programs |
| Team | Skill Profiles, Assignments |
| Job Roles | Skills Catalog, UserJobRole model (deletion guard) |
| Skill Gap Analysis | Team (scope), and reads of the job role, profile, program and assignment models |
| Seed | Models, Auth (password hashing) |

No component depends on Skill Gap Analysis, so the dependencies have no cycles.

## Web dependency matrix

| Component | Depends on |
|---|---|
| API Client | The REST API only |
| Auth | API Client |
| App Shell | Auth, UI Kit |
| My Development, Team, Skill Gaps, Administration | API Client, Auth, UI Kit |

Feature areas do not import from each other. Assigning from the Skill Gaps views calls the API Client directly.

## Communication and data flow

```text
+------------------------------+
| Browser: skilltrack-web      |
|  Pages -> API Client         |
+--------------+---------------+
               |  JSON over HTTP, bearer token
               v
+--------------+---------------+
| skilltrack-api               |
|  Routes -> Services -> Models|
+--------------+---------------+
               |  SQLAlchemy
               v
+--------------+---------------+
| SQLite database              |
+------------------------------+
```

### Skill gap data flow

```text
+-----------------+     +------------------+
| Job role skills |     | Profile levels   |
+--------+--------+     +--------+---------+
         |                       |
         +-----------+-----------+
                     v
         +-----------+-----------+
         | Gap calculation (API) |<---- active programs, assignments
         +-----------+-----------+
                     v
         +-----------+-----------+
         | Person report or      |
         | overview (web views)  |
         +-----------------------+
```

## Local wiring and configuration

Unchanged from version 1. No new settings.

| Setting | Unit | Default |
|---|---|---|
| API port | API | `8000` |
| Web dev port | Web | `5173` |
| Dev proxy | Web | `/api` to `http://localhost:8000` |
| `VITE_API_BASE_URL` | Web | Empty (same origin, uses the proxy) |
| `CORS_ORIGINS` | API | `http://localhost:5173` |
| `DATABASE_URL` | API | Local SQLite file |
| `JWT_SECRET` | API | No built-in value; must be set |
