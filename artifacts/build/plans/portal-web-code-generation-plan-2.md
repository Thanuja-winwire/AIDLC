# Code Generation Plan: portal-web (Version 2)

This plan is the single source of truth for generating Portal Web. It is built after Portal API.

## Unit Context

- **Stories**: US-01 to US-16 (screens for each). Version 2 adds the screens for US-14 to US-16.
- **Depends on**: portal-api over HTTP, using relative `/api` paths through the Vite proxy (default `http://localhost:4000`)
- **Contract**: request and response types follow `app-architecture-2.md` and are checked against the API code as built
- **Database entities**: none
- **Code location**: `code/v2/web/`, starting as a copy of version 1. Version 1 in `code/` is not modified.
- **Screen design**: there is no separate Portal Web functional design and no Figma design. Screens follow the stories, the architecture's page list and the enterprise UI baseline (existing MUI theme, responsive layout, loading, empty and error states, `data-testid` attributes).
- **Visual check**: code generation runs no commands, so screens are not rendered or screenshotted here. Their appearance stays unverified until the app is run.

## Steps

- [x] **Step 1: Foundation and sign-in** (version 1, carried over). Stories: US-01, US-02.
- [x] **Step 2: Learner screens** (version 1, carried over). Stories: US-03 to US-06.
- [x] **Step 3: Instructor and Administrator screens, and documentation** (version 1, carried over). Stories: US-07 to US-13.
- [ ] **Step 4: Verification page** (version 2). Public page, sign-in link, routes, API call, tests, repository setup guide and unit summary (`artifacts/build/portal-web/docs/code-summary-2.md`). Stories: US-02, US-14 to US-16.

## Step 4 Changes

| Change | Files | Stories |
|---|---|---|
| `VerifiedCertificate` type and `verifyApi.lookup` | `api/types.ts`, `api/verifyApi.ts` | US-14 |
| `/verify` and `/verify/:certificateNumber`, outside both route guards | `App.tsx` | US-02, US-14, US-15 |
| Public layout without role navigation | `verification/VerificationLayout.tsx` | US-14 |
| ID form and result, with loading, not found, limit reached and retry states; empty ID not submitted; check another ID | `verification/VerifyPage.tsx` | US-14 to US-16 |
| "Verify a certificate" link on the sign-in page | `auth/LoginPage.tsx` | US-14 |

## File to User Story Map

Paths are the version 2 copies. Files not named in Step 4 are carried over unchanged.

### Step 1: Foundation and sign-in

| File path | User stories |
|-----------|--------------|
| code/v2/web/package.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/tsconfig.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/vite.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/index.html | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/.env.example | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/.gitignore | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/main.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/App.tsx | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18) |
| code/v2/web/src/theme.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/api/types.ts | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/web/src/api/client.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/api/authApi.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/api/usersApi.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/web/src/api/manageApi.ts | US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-09: Publish and unpublish a course (FR-07); US-10: View learner progress (FR-13); US-13: Oversee and remove courses (FR-08) |
| code/v2/web/src/api/learnApi.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10); US-05: Take a quiz and retake it (FR-11) |
| code/v2/web/src/api/certificatesApi.ts | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/web/src/auth/AuthContext.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/auth/RouteGuards.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/auth/AuthLayout.tsx | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/auth/LoginPage.tsx | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/web/src/auth/RegisterPage.tsx | US-01: Register as a learner (FR-02) |
| code/v2/web/src/components/AppLayout.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/components/PageHeader.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/components/StateViews.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/components/ConfirmDialog.tsx | US-12: Manage and deactivate users (FR-04); US-13: Oversee and remove courses (FR-08) |
| code/v2/web/src/components/ProgressBar.tsx | US-04: Study lessons and track progress (FR-10); US-10: View learner progress (FR-13) |
| code/v2/web/src/components/NotFoundPage.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/src/hooks/useAsync.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/tests/setup.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/tests/client.test.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/v2/web/tests/auth.test.tsx | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |

### Step 2: Learner screens

| File path | User stories |
|-----------|--------------|
| code/v2/web/src/learner/CatalogPage.tsx | US-03: Browse the catalog and enroll (FR-09) |
| code/v2/web/src/learner/CourseDetailPage.tsx | US-03: Browse the catalog and enroll (FR-09) |
| code/v2/web/src/learner/MyCoursesPage.tsx | US-04: Study lessons and track progress (FR-10) |
| code/v2/web/src/learner/LearnPage.tsx | US-04: Study lessons and track progress (FR-10); US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/web/src/learner/QuizPage.tsx | US-05: Take a quiz and retake it (FR-11) |
| code/v2/web/src/learner/CertificatesPage.tsx | US-06: Earn and download a certificate (FR-12, FR-19) |
| code/v2/web/tests/learner.test.tsx | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10); US-05: Take a quiz and retake it (FR-11); US-06: Earn and download a certificate (FR-12, FR-19) |

### Step 3: Instructor and Administrator screens, and documentation

| File path | User stories |
|-----------|--------------|
| code/v2/web/src/instructor/TeachPage.tsx | US-07: Create and edit a course with lessons (FR-06) |
| code/v2/web/src/instructor/ProgressPage.tsx | US-10: View learner progress (FR-13) |
| code/v2/web/src/course-editor/CourseEditorPage.tsx | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/v2/web/src/course-editor/LessonDialog.tsx | US-07: Create and edit a course with lessons (FR-06) |
| code/v2/web/src/course-editor/QuizDialog.tsx | US-08: Build course quizzes (FR-06) |
| code/v2/web/src/course-editor/quizForm.ts | US-08: Build course quizzes (FR-06) |
| code/v2/web/src/admin/UsersPage.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/web/src/admin/UserDialog.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/v2/web/src/admin/AdminCoursesPage.tsx | US-13: Oversee and remove courses (FR-08) |
| code/v2/web/tests/courseEditor.test.tsx | US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-09: Publish and unpublish a course (FR-07) |
| code/v2/web/tests/admin.test.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04); US-13: Oversee and remove courses (FR-08) |
| code/v2/README.md | US-02: Sign in and out securely (FR-01, FR-05); US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |

### Step 4: Verification page (new files)

| File path | User stories |
|-----------|--------------|
| code/v2/web/src/api/verifyApi.ts | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18) |
| code/v2/web/src/verification/VerificationLayout.tsx | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17) |
| code/v2/web/src/verification/VerifyPage.tsx | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18); US-16: Limit repeated verification lookups (FR-14) |
| code/v2/web/tests/verification.test.tsx | US-14: Verify a certificate by its ID (FR-14, FR-15, FR-16, FR-17); US-15: Open a certificate result from a direct link (FR-18); US-16: Limit repeated verification lookups (FR-14) |
