# SkillTrack Component Dependencies

## API dependency matrix

Every component uses Core. Every route component uses Auth guards.

| Component | Depends on |
|---|---|
| Auth | Core, User model |
| Employees | Departments (existence check), Auth (password hashing) |
| Departments | User model (deletion guard) |
| Skills Catalog | UserSkill and ProgramSkill models (deletion guard) |
| Skill Profiles | Skills Catalog |
| Programs | Skills Catalog, Assignment model (deletion guard) |
| Assignments | Programs |
| Team | Skill Profiles, Assignments |
| Seed | Models, Auth (password hashing) |

## Web dependency matrix

| Component | Depends on |
|---|---|
| API Client | The REST API only |
| Auth | API Client |
| App Shell | Auth, UI Kit |
| My Development, Team, Administration | API Client, Auth, UI Kit |

Feature areas do not import from each other.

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

## Local wiring and configuration

| Setting | Unit | Default |
|---|---|---|
| API port | API | `8000` |
| Web dev port | Web | `5173` |
| Dev proxy | Web | `/api` to `http://localhost:8000` |
| `VITE_API_BASE_URL` | Web | Empty (same origin, uses the proxy) |
| `CORS_ORIGINS` | API | `http://localhost:5173` |
| `DATABASE_URL` | API | Local SQLite file |
| `JWT_SECRET` | API | No built-in value; must be set |
