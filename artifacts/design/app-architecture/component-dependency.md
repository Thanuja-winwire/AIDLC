# Component Dependencies: Meridian Learning Portal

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
| Reporting | Platform, Access Control |

## portal-web Dependency Matrix

| Component | Depends on |
|---|---|
| App Shell | Auth, Shared UI |
| Auth | API Client |
| Learner, Instructor, Administrator areas | Auth, API Client, Shared UI |
| API Client, Shared UI | None |

## Communication

```text
Browser (portal-web, localhost:5173)
    |  JSON over HTTP, session cookie, path /api/*
    |  (local development: Vite proxy)
    v
portal-api (localhost:4000)
    |  Prisma
    v
PostgreSQL (localhost:5432)
```

The browser calls relative `/api/...` paths, so the web app and API share one origin and no cross-origin setup is needed.

## Data Flow: Request Handling

```text
Request -> origin check (changes only) -> session lookup -> role check
        -> input validation -> service (ownership/enrollment) -> repository
        -> response, or the standard error format
```

## Libraries

| Unit | Libraries |
|---|---|
| portal-api | Express, TypeScript, Prisma, Zod, bcryptjs, cookie-parser, PDFKit, Vitest, Supertest |
| portal-web | React, TypeScript, Vite, React Router, MUI, Vitest, React Testing Library |
