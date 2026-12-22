# Code Generation Plan: portal-web

This plan is the single source of truth for generating Portal Web. It is built after Portal API.

## Unit Context

- **Stories**: US-01 to US-13 (screens for each)
- **Depends on**: portal-api over HTTP, using relative `/api` paths through the Vite proxy (default `http://localhost:4000`)
- **Contract**: request and response types follow `app-architecture.md` and are checked against the API code as built
- **Database entities**: none
- **Code location**: `code/web/`
- **Screen design**: there is no separate Portal Web functional design and no Figma design. Screens follow the stories, the architecture's page list and the enterprise UI baseline (MUI custom theme, responsive layout, loading, empty and error states, `data-testid` attributes).
- **Visual check**: code generation runs no commands, so screens are not rendered or screenshotted here. Their appearance stays unverified until the app is run.

## Steps

- [x] **Step 1: Foundation and sign-in.** Project setup, theme, app layout, API client, sign-in, registration, route guards, shared screen states and their tests. Stories: US-01, US-02.
- [x] **Step 2: Learner screens.** Catalog, course details, My courses, lessons, quizzes, certificates and tests. Stories: US-03 to US-06.
- [ ] **Step 3: Instructor and Administrator screens, and documentation.** Course, lesson and quiz authoring, publishing, learner progress, user management, course oversight, tests, the repository setup guide and unit summary (`artifacts/build/portal-web/docs/code-summary.md`). Stories: US-07 to US-13.

`App.tsx` is created in Step 1 and gains routes in Steps 2 and 3, so no step imports a screen that does not exist yet.

## File to User Story Map

### Step 1: Foundation and sign-in

| File path | User stories |
|-----------|--------------|
| code/web/package.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/tsconfig.json | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/vite.config.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/index.html | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/.env.example | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/.gitignore | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/main.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/App.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/theme.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/api/types.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/api/client.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/api/authApi.ts | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/api/usersApi.ts | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/web/src/api/manageApi.ts | US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-09: Publish and unpublish a course (FR-07); US-10: View learner progress (FR-13); US-13: Oversee and remove courses (FR-08) |
| code/web/src/api/learnApi.ts | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10); US-05: Take a quiz and retake it (FR-11) |
| code/web/src/api/certificatesApi.ts | US-06: Earn and download a certificate (FR-12) |
| code/web/src/auth/AuthContext.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/auth/RouteGuards.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/auth/AuthLayout.tsx | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/auth/LoginPage.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/auth/RegisterPage.tsx | US-01: Register as a learner (FR-02) |
| code/web/src/components/AppLayout.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/components/PageHeader.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/components/StateViews.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/components/ConfirmDialog.tsx | US-12: Manage and deactivate users (FR-04); US-13: Oversee and remove courses (FR-08) |
| code/web/src/components/ProgressBar.tsx | US-04: Study lessons and track progress (FR-10); US-10: View learner progress (FR-13) |
| code/web/src/components/NotFoundPage.tsx | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/src/hooks/useAsync.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/tests/setup.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/tests/client.test.ts | US-02: Sign in and out securely (FR-01, FR-05) |
| code/web/tests/auth.test.tsx | US-01: Register as a learner (FR-02); US-02: Sign in and out securely (FR-01, FR-05) |

### Step 2: Learner screens

| File path | User stories |
|-----------|--------------|
| code/web/src/learner/CatalogPage.tsx | US-03: Browse the catalog and enroll (FR-09) |
| code/web/src/learner/CourseDetailPage.tsx | US-03: Browse the catalog and enroll (FR-09) |
| code/web/src/learner/MyCoursesPage.tsx | US-04: Study lessons and track progress (FR-10) |
| code/web/src/learner/LearnPage.tsx | US-04: Study lessons and track progress (FR-10); US-06: Earn and download a certificate (FR-12) |
| code/web/src/learner/QuizPage.tsx | US-05: Take a quiz and retake it (FR-11) |
| code/web/src/learner/CertificatesPage.tsx | US-06: Earn and download a certificate (FR-12) |
| code/web/tests/learner.test.tsx | US-03: Browse the catalog and enroll (FR-09); US-04: Study lessons and track progress (FR-10); US-05: Take a quiz and retake it (FR-11); US-06: Earn and download a certificate (FR-12) |

### Step 3: Instructor and Administrator screens, and documentation

| File path | User stories |
|-----------|--------------|
| code/web/src/instructor/TeachPage.tsx | US-07: Create and edit a course with lessons (FR-06) |
| code/web/src/instructor/ProgressPage.tsx | US-10: View learner progress (FR-13) |
| code/web/src/course-editor/CourseEditorPage.tsx | US-07: Create and edit a course with lessons (FR-06); US-09: Publish and unpublish a course (FR-07); US-13: Oversee and remove courses (FR-08) |
| code/web/src/course-editor/LessonDialog.tsx | US-07: Create and edit a course with lessons (FR-06) |
| code/web/src/course-editor/QuizDialog.tsx | US-08: Build course quizzes (FR-06) |
| code/web/src/course-editor/quizForm.ts | US-08: Build course quizzes (FR-06) |
| code/web/src/admin/UsersPage.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/web/src/admin/UserDialog.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04) |
| code/web/src/admin/AdminCoursesPage.tsx | US-13: Oversee and remove courses (FR-08) |
| code/web/tests/courseEditor.test.tsx | US-07: Create and edit a course with lessons (FR-06); US-08: Build course quizzes (FR-06); US-09: Publish and unpublish a course (FR-07) |
| code/web/tests/admin.test.tsx | US-11: Create staff accounts (FR-03); US-12: Manage and deactivate users (FR-04); US-13: Oversee and remove courses (FR-08) |
| code/README.md | US-02: Sign in and out securely (FR-01, FR-05) |
