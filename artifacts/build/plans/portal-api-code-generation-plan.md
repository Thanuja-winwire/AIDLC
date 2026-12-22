# Code Generation Plan: portal-api

This plan is the single source of truth for generating Portal API.

## Unit Context

- **Stories**: US-01 to US-13 (server side of each)
- **Depends on**: PostgreSQL. No other unit.
- **Provides**: the endpoint contract in `app-architecture.md`, used by portal-web
- **Owns**: all database entities in `domain-entities.md`
- **Code location**: `code/api/` (plus `code/docker-compose.yml` for the local database)
- **Project type**: greenfield

## Steps

- [ ] **Step 1: Foundation.** Project setup, configuration, database schema and first migration, shared errors and validation, data access for every feature, validation tests. Stories: US-01 to US-13.
- [ ] **Step 2: Business logic and API.** Access control, services, routes, certificate PDF, first administrator script, unit tests and one end-to-end API test against a real database. Stories: US-01 to US-13.
- [ ] **Step 3: Documentation.** API setup guide and unit summary (`artifacts/build/portal-api/docs/code-summary.md`).

Layering follows the architecture: routes validate input, services apply rules, only repositories use Prisma. Nothing is run during code generation; compiling, starting and testing are covered by Build and Test and run in Verify.

## File to User Story Map

### Step 1: Foundation

| File path | User stories |
|-----------|--------------|
| code/docker-compose.yml | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/package.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tsconfig.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tsconfig.build.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/vitest.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/.env.example | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/.gitignore | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/prisma/schema.prisma | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12) |
| code/api/prisma/migrations/0001_init/migration.sql | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12) |
| code/api/prisma/migrations/migration_lock.toml | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/db.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/errors.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/types.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/validation.ts | US-01: Register as a learner (FR-02); US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-11: Create staff accounts (FR-03) |
| code/api/src/features/accounts/sessionRepository.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/features/users/userRepository.ts | US-01: Register as a learner (FR-02); US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/api/src/features/courses/courseRepository.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/api/src/features/quizzes/quizRepository.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/api/src/features/learning/learningRepository.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/api/src/features/certificates/certificateRepository.ts | US-06: Earn and download a certificate (FR-12) |
| code/api/src/features/reporting/reportingRepository.ts | US-10: View learner progress (FR-13) |
| code/api/tests/validation.test.ts | US-01: Register as a learner (FR-02); US-08: Build course quizzes (FR-06) |

### Step 2: Business logic and API

| File path | User stories |
|-----------|--------------|
| code/api/src/app.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/server.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/middleware/accessControl.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/middleware/originCheck.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/middleware/errorHandler.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/features/accounts/passwordHasher.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/features/accounts/accountService.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/features/accounts/accountRoutes.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/src/features/users/userService.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/api/src/features/users/userRoutes.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/api/scripts/createAdmin.ts | US-11: Create staff accounts (FR-03) |
| code/api/src/features/courses/courseService.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/api/src/features/courses/courseRoutes.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/api/src/features/quizzes/grading.ts | US-05: Take a quiz and retake it (FR-11) |
| code/api/src/features/quizzes/quizService.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/api/src/features/quizzes/quizRoutes.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/api/src/features/learning/progress.ts | US-04: Study lessons and track progress (FR-10); US-10: View learner progress (FR-13) |
| code/api/src/features/learning/learningService.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/api/src/features/learning/learningRoutes.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/api/src/features/certificates/certificateService.ts | US-06: Earn and download a certificate (FR-12) |
| code/api/src/features/certificates/pdfRenderer.ts | US-06: Earn and download a certificate (FR-12) |
| code/api/src/features/certificates/certificateRoutes.ts | US-06: Earn and download a certificate (FR-12) |
| code/api/src/features/reporting/reportingService.ts | US-10: View learner progress (FR-13) |
| code/api/src/features/reporting/reportingRoutes.ts | US-10: View learner progress (FR-13) |
| code/api/tests/fakes.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tests/accessControl.test.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tests/accountService.test.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tests/userService.test.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/api/tests/courseService.test.ts | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/api/tests/grading.test.ts | US-05: Take a quiz and retake it (FR-11) |
| code/api/tests/quizService.test.ts | US-05: Take a quiz and retake it (FR-11); US-08: Build course quizzes (FR-06) |
| code/api/tests/learningService.test.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10) |
| code/api/tests/certificateService.test.ts | US-06: Earn and download a certificate (FR-12) |
| code/api/tests/reportingService.test.ts | US-10: View learner progress (FR-13) |
| code/api/vitest.integration.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/api/tests/integration/api.test.ts | US-02: Sign in and out securely (FR-01, FR-05); US-07: Create and edit a course with lessons (FR-06); US-06: Earn and download a certificate (FR-12) |

### Step 3: Documentation

| File path | User stories |
|-----------|--------------|
| code/api/README.md | US-02: Sign in and out securely (FR-01, FR-05) |
