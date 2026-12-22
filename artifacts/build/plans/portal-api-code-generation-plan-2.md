# Code Generation Plan: portal-api (Version 2)

This plan is the single source of truth for generating Portal API.

## Unit Context

- **Stories**: US-01 to US-16 (server side of each). Version 2 adds US-14 to US-16 and updates US-02 and US-06.
- **Depends on**: PostgreSQL. No other unit.
- **Provides**: the endpoint contract in `app-architecture-2.md`, used by portal-web
- **Owns**: all database entities in `domain-entities-2.md`. Version 2 needs no schema change or migration.
- **Code location**: `code/v2/api/` (plus `code/v2/docker-compose.yml`), starting as a copy of version 1. Version 1 in `code/` is not modified.

## Steps

- [x] **Step 1: Foundation** (version 1, carried over). Project setup, configuration, database schema, shared errors and validation, data access.
- [x] **Step 2: Business logic and API** (version 1, carried over). Access control, services, routes, certificate PDF, first administrator script, tests.
- [x] **Step 3: Documentation** (version 1, carried over). Setup guide and unit summary.
- [ ] **Step 4: Certificate verification** (version 2). Public lookup, lookup limit, address on the PDF, configuration, tests, setup guide and unit summary (`artifacts/build/portal-api/docs/code-summary-2.md`). Stories: US-02, US-06, US-14 to US-16.

Layering follows the architecture: routes validate input, services apply rules, only repositories use Prisma. Nothing is run during code generation; compiling, starting and testing are covered by Build and Test and run in Verify.

## Step 4 Changes

| Change | Files | Rules |
|---|---|---|
| `VERIFICATION_URL` and `TRUST_PROXY_HOPS` settings, checked at start-up | `config.ts`, `.env.example` | BR-54 |
| `RATE_LIMITED` error and `VerifiedCertificate` type | `errors.ts`, `types.ts` | BR-46, BR-51 |
| Exact lookup by certificate number | `certificateRepository.ts` | BR-44 |
| `GET /api/verify/:certificateNumber`, not cached, no session | `verificationRoutes.ts`, `verificationService.ts`, `app.ts` | BR-43 to BR-48 |
| 10 lookups per address in 60 seconds, with an injectable clock | `lookupLimiter.ts`, `app.ts` | BR-49 to BR-52 |
| Verification address on new PDF downloads, still one page | `certificateService.ts`, `pdfRenderer.ts`, `app.ts` | BR-53 |

The new settings are optional where the app and services are constructed in code, with the local defaults, so existing callers keep working.

## File to User Story Map

Paths are the version 2 copies. Files not named in Step 4 are carried over unchanged.

### Step 1: Foundation

| File path | User stories |
|-----------|--------------|
| code/v2/docker-compose.yml | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/package.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/tsconfig.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/tsconfig.build.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/vitest.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/.env.example | US-02: Sign in and out securely (FR-01, FR-05); US-06: Earn and download a certificate (FR-12, FR-19); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/.gitignore | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/prisma/schema.prisma | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/prisma/migrations/0001_init/migration.sql | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/prisma/migrations/migration_lock.toml | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/config.ts | US-02: Sign in and out securely (FR-01, FR-05); US-06: Earn and download a certificate (FR-12, FR-19); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/src/db.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/errors.ts | US-02: Sign in and out securely (FR-01, FR-05); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/src/types.ts | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/api/src/validation.ts | US-01: Register as a learner (FR-02); US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-11: Create staff accounts (FR-03) |
| code/v2/api/src/features/accounts/sessionRepository.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/features/users/userRepository.ts | US-01: Register as a learner (FR-02); US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/api/src/features/courses/courseRepository.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/v2/api/src/features/quizzes/quizRepository.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/v2/api/src/features/learning/learningRepository.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/v2/api/src/features/certificates/certificateRepository.ts | US-06: Earn and download a certificate (FR-12, FR-19); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/api/src/features/reporting/reportingRepository.ts | US-10: View learner progress (FR-13) |
| code/v2/api/tests/validation.test.ts | US-01: Register as a learner (FR-02); US-08: Build course quizzes (FR-06) |

### Step 2: Business logic and API

| File path | User stories |
|-----------|--------------|
| code/v2/api/src/app.ts | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/src/server.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/middleware/accessControl.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/middleware/originCheck.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/middleware/errorHandler.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/features/accounts/passwordHasher.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/features/accounts/accountService.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/features/accounts/accountRoutes.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/src/features/users/userService.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/api/src/features/users/userRoutes.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/api/scripts/createAdmin.ts | US-11: Create staff accounts (FR-03) |
| code/v2/api/src/features/courses/courseService.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/v2/api/src/features/courses/courseRoutes.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/v2/api/src/features/quizzes/grading.ts | US-05: Take a quiz and retake it (FR-11) |
| code/v2/api/src/features/quizzes/quizService.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/v2/api/src/features/quizzes/quizRoutes.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/v2/api/src/features/learning/progress.ts | US-04: Study lessons and track progress (FR-10); US-10: View learner progress (FR-13) |
| code/v2/api/src/features/learning/learningService.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/v2/api/src/features/learning/learningRoutes.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/v2/api/src/features/certificates/certificateService.ts | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/src/features/certificates/pdfRenderer.ts | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/src/features/certificates/certificateRoutes.ts | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/src/features/reporting/reportingService.ts | US-10: View learner progress (FR-13) |
| code/v2/api/src/features/reporting/reportingRoutes.ts | US-10: View learner progress (FR-13) |
| code/v2/api/tests/fakes.ts | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/api/tests/accessControl.test.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/tests/accountService.test.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/tests/userService.test.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/api/tests/courseService.test.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/v2/api/tests/grading.test.ts | US-05: Take a quiz and retake it (FR-11) |
| code/v2/api/tests/quizService.test.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/v2/api/tests/learningService.test.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/v2/api/tests/certificateService.test.ts | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/api/tests/reportingService.test.ts | US-10: View learner progress (FR-13) |
| code/v2/api/vitest.integration.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/api/tests/integration/api.test.ts | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12, FR-19); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |

### Step 3: Documentation

| File path | User stories |
|-----------|--------------|
| code/v2/api/README.md | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |

### Step 4: Certificate verification (new files)

| File path | User stories |
|-----------|--------------|
| code/v2/api/src/features/verification/verificationService.ts | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18) |
| code/v2/api/src/features/verification/verificationRoutes.ts | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/src/middleware/lookupLimiter.ts | US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/tests/verificationService.test.ts | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/api/tests/verificationRoutes.test.ts | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/tests/lookupLimiter.test.ts | US-16: Limit repeated verification lookups (FR-14) |
| code/v2/api/tests/config.test.ts | US-06: Earn and download a certificate (FR-12, FR-19); US-16: Limit repeated verification lookups (FR-14) |
