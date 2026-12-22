# Code Generation Plan: Backend API

**Unit**: `backend-api` (first of two) in `code/backend/`
**Project**: Greenfield. This plan is the single source of truth for generating this unit.

## Unit Context

- **Stories**: US-1 to US-10
- **Depends on**: nothing. **Used by**: `web-app`, over HTTP only
- **Contract**: the endpoints, data types and error format in `component-dependency.md`
- **Rules**: `business-rules.md`, `business-logic-model.md`, `domain-entities.md`
- **Owns**: User, Session, Decision, Option, Point, Criterion, Rating, FinalRecord, Review
- **Defaults**: port 3001, allowed origin `http://localhost:5173`, SQLite file database
- **Stack**: Express, TypeScript, Prisma, `zod`, `bcryptjs`, Vitest with Supertest

## Steps

- [x] **Step 1: Foundation** (US-1 to US-10): project setup, database schema and migration, configuration, errors, types, input validation, scoring and review-due functions, with unit tests
- [ ] **Step 2: Business logic and API** (US-1 to US-10): services, middleware, routes and server, with API tests for sign-in, ownership and the decide-and-review flow
- [ ] **Step 3: Documentation**: backend README and unit summary (`artifacts/build/backend-api/docs/summary.md`)

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/.gitignore | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/package.json | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/tsconfig.json | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/tsconfig.build.json | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/vitest.config.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/.env.example | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/prisma/schema.prisma | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3); US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-7: Save my final decision (FR-11, FR-12); US-10: Record the outcome (FR-14) |
| code/backend/prisma/migrations/20260101000000_init/migration.sql | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3); US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-7: Save my final decision (FR-11, FR-12); US-10: Record the outcome (FR-14) |
| code/backend/prisma/migrations/migration_lock.toml | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/config.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/db.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/errors.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/backend/src/types.ts | US-2: Create and manage decisions (FR-3); US-6: Compare options side by side (FR-9, FR-10); US-7: Save my final decision (FR-11, FR-12); US-10: Record the outcome (FR-14) |
| code/backend/src/validation/schemas.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3); US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-7: Save my final decision (FR-11, FR-12); US-10: Record the outcome (FR-14) |
| code/backend/src/services/scoring.ts | US-6: Compare options side by side (FR-9, FR-10) |
| code/backend/src/services/reviewState.ts | US-9: Notice reviews that are due (FR-13) |
| code/backend/tests/scoring.test.ts | US-6: Compare options side by side (FR-9, FR-10) |
| code/backend/tests/reviewState.test.ts | US-9: Notice reviews that are due (FR-13) |
| code/backend/tests/schemas.test.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-7: Save my final decision (FR-11, FR-12) |
| code/backend/src/services/authService.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/services/decisionService.ts | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4); US-6: Compare options side by side (FR-9, FR-10); US-9: Notice reviews that are due (FR-13) |
| code/backend/src/services/contentService.ts | US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8) |
| code/backend/src/services/lifecycleService.ts | US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12); US-10: Record the outcome (FR-14) |
| code/backend/src/middleware/requireUser.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/middleware/originCheck.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/middleware/validate.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/backend/src/middleware/errorHandler.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/backend/src/routes/authRoutes.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/src/routes/decisionRoutes.ts | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4) |
| code/backend/src/routes/contentRoutes.ts | US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8) |
| code/backend/src/routes/lifecycleRoutes.ts | US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12); US-10: Record the outcome (FR-14) |
| code/backend/src/app.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/backend/src/server.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/tests/globalSetup.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/tests/helpers.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/backend/tests/auth.test.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/backend/tests/decisions.test.ts | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4) |
| code/backend/tests/content.test.ts | US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-6: Compare options side by side (FR-9, FR-10) |
| code/backend/tests/lifecycle.test.ts | US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12); US-9: Notice reviews that are due (FR-13); US-10: Record the outcome (FR-14) |
| code/backend/README.md | US-1: Register, sign in and sign out (FR-1, FR-2) |
