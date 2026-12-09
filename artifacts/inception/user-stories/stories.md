# User Stories — Meridian Learning Portal

Breakdown: persona-based with a shared Authentication group (11 stories, 2-3 acceptance criteria each).

## Authentication

### US-01: Register and sign in
**As a** visitor (any persona), **I want** to register with email, password and a role and sign in, **so that** I can use the portal.
**Requirements**: Section 3 (auth, self-selected role, hashed passwords, token sessions)
**Target outcome**: Users hold an authenticated session with a role.
**Acceptance Criteria**
- AC1: Registering with a valid unique email, password and role creates the account; sign-in returns a token.
- AC2: Duplicate email or invalid input is rejected with a clear JSON error.
- AC3: Wrong credentials or a deactivated account cannot sign in.
**Definition of Done**: Passwords bcrypt-hashed; endpoint tests pass.

### US-02: Role-based access
**As a** user, **I want** access limited to my role's features, **so that** data and actions are protected.
**Requirements**: Section 3 (RBAC on every endpoint)
**Target outcome**: UI routes and API endpoints enforce roles.
**Acceptance Criteria**
- AC1: Calls without a valid token get 401; calls with the wrong role get 403.
- AC2: The UI shows navigation only for the user's role.
**Definition of Done**: Tests cover 401/403 for each role area.

## Learner

### US-03: Browse and view courses (FR-L1, FR-L2)
**As a** Learner, **I want** to search the published catalog and view course details, **so that** I can pick a course.
**Requirements**: FR-L1, FR-L2
**Target outcome**: Searchable catalog and detail page.
**Acceptance Criteria**
- AC1: Only published courses appear; search filters by title/description.
- AC2: Detail page shows description, lesson list and assessment info; empty results show a designed empty state.
**Definition of Done**: UI states (loading/empty/error) designed; API tested.

### US-04: Enroll and unenroll (FR-L3)
**As a** Learner, **I want** to enroll in or leave a course, **so that** I manage what I study.
**Requirements**: FR-L3
**Target outcome**: Enrollment records per learner and course.
**Acceptance Criteria**
- AC1: Enrolling adds the course to My courses; double enrollment is prevented.
- AC2: Unenrolling removes it after confirmation.
**Definition of Done**: Tests for enroll, duplicate and unenroll.

### US-05: Study lessons and track progress (FR-L4, FR-L5)
**As a** Learner, **I want** to read lessons, mark them complete and see my progress, **so that** I know where I stand.
**Requirements**: FR-L4, FR-L5
**Target outcome**: Per-lesson completion and a My courses dashboard.
**Acceptance Criteria**
- AC1: Marking a lesson complete updates the course percentage and the dashboard.
- AC2: Only enrolled learners can view lessons or record progress.
**Definition of Done**: Progress calculation tested.

### US-06: Take assessments (FR-L6)
**As a** Learner, **I want** to take a multiple-choice quiz with automatic grading, **so that** I can prove mastery.
**Requirements**: FR-L6
**Target outcome**: Graded attempts with pass/fail against the pass mark (default 70%).
**Acceptance Criteria**
- AC1: Submitting answers returns score and pass/fail; retakes are allowed.
- AC2: Best and latest scores are displayed.
- AC3: Correct answers are never exposed before submission.
**Definition of Done**: Grading logic tested.

### US-07: Earn and download certificates (FR-L7, FR-L8)
**As a** Learner, **I want** a certificate when I finish a course, **so that** I can show my achievement.
**Requirements**: FR-L7, FR-L8
**Target outcome**: Auto-issued certificate with unique ID and PDF download.
**Acceptance Criteria**
- AC1: Certificate is issued once all lessons are complete and the assessment is passed (or lessons only if no assessment).
- AC2: Certificates list shows earned certificates; PDF downloads with learner, course, date and ID.
**Definition of Done**: Issuance is idempotent; PDF generation tested.

## Instructor

### US-08: Manage courses and lessons (FR-I1, FR-I2)
**As an** Instructor, **I want** to create, edit, publish and delete my courses and their lessons, **so that** I can offer content.
**Requirements**: FR-I1, FR-I2
**Target outcome**: Authoring of courses with ordered lessons.
**Acceptance Criteria**
- AC1: I can create/edit/delete my own courses and publish or unpublish them.
- AC2: Lessons can be added, edited and reordered; I cannot modify others' courses.
**Definition of Done**: Ownership checks tested.

### US-09: Author assessments (FR-I3)
**As an** Instructor, **I want** to build one multiple-choice assessment per course, **so that** learners can be graded.
**Requirements**: FR-I3
**Target outcome**: Assessment with questions, options, correct answers and pass mark.
**Acceptance Criteria**
- AC1: Each question needs at least two options and exactly one correct answer.
- AC2: Pass mark is configurable (default 70%).
**Definition of Done**: Validation tested.

### US-10: View learner progress (FR-I4)
**As an** Instructor, **I want** to see enrolled learners with progress and results, **so that** I can support them.
**Requirements**: FR-I4
**Target outcome**: Roster per own course.
**Acceptance Criteria**
- AC1: Roster shows learner, percent complete, best score and certificate status.
- AC2: Only the owning instructor can view it.
**Definition of Done**: Access tested.

## Administrator

### US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3)
**As an** Administrator, **I want** to manage users and courses and see platform totals, **so that** the platform stays healthy.
**Requirements**: FR-A1, FR-A2, FR-A3
**Target outcome**: Admin console.
**Acceptance Criteria**
- AC1: I can search, create, edit, deactivate/reactivate users and change roles.
- AC2: I can list, edit, unpublish or delete any course.
- AC3: Dashboard shows users by role, courses, enrollments and certificates.
**Definition of Done**: Admin-only access tested.

## Persona Mapping
Lena: US-01..07 | Ivan: US-01, 02, 08..10 | Ada: US-01, 02, 11

## INVEST check
Stories are independent enough to build in order, valuable, estimable, small for a Simple build, and testable via their ACs. All FRs are covered.
