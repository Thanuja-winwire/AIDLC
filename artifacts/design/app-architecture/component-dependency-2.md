# Component Dependencies: Meridian Learning Portal (Version 2)

## portal-api Dependency Matrix

| Component | Depends on |
|---|---|
| Platform | None |
| Access Control | Platform, Accounts (session lookup), Learning repository (enrollment check) |
| Accounts | Platform |
| Users | Platform, Access Control, Accounts (password hashing, sessions) |
| Courses | Platform, Access Control |
| Quizzes | Platform, Access Control, Learning, Certificates |
| Learning | Platform, Access Control, Certificates |
| Certificates | Platform, Access Control |
| Verification (new) | Platform, Certificates repository, Lookup Limiter |
| Lookup Limiter (new) | Platform |
| Reporting | Platform, Access Control |

## portal-web Dependency Matrix

| Component | Depends on |
|---|---|
| App Shell | Auth, Shared UI, routes to every area |
| Auth | API Client |
| Learner, Instructor, Administrator areas | Auth, API Client, Shared UI |
| Verification Area (new) | API Client, Shared UI (not Auth) |
| API Client, Shared UI | None |

## Communication

```text
Browser (portal-web, localhost:5173)
    |  JSON over HTTP, path /api/*, session cookie where signed in
    |  (local development: Vite proxy)
    v
portal-api (localhost:4000)
    |  Prisma
    v
PostgreSQL (localhost:5432)
```

The browser calls relative `/api/...` paths, so the web app and API share one origin and no cross-origin setup is needed.

## Data Flow: Protected Request

```text
Request -> origin check (changes only) -> session lookup -> role check
        -> input validation -> service (ownership/enrollment) -> repository
        -> response, or the standard error format
```

## Data Flow: Public Certificate Lookup (new)

```text
Request -> lookup limit (by client address) -> verification service
        -> certificate repository -> four public fields,
           or NOT_FOUND / RATE_LIMITED in the standard error format
```

The verification routes are mounted before the other feature routes, so no sign-in check can apply to them.

## Libraries

| Unit | Libraries |
|---|---|
| portal-api | Express, TypeScript, Prisma, Zod, bcryptjs, cookie-parser, PDFKit, Vitest, Supertest |
| portal-web | React, TypeScript, Vite, React Router, MUI, Vitest, React Testing Library |

Version 2 adds no libraries.
