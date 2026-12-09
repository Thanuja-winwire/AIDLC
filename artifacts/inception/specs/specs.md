# Specification — Meridian Learning Portal

**Workflow type**: Simple | **Project type**: Greenfield | **Extensions**: none enforced (security baseline opted out)

## 1. Overview
A Learning Management System with three roles: Learner, Instructor, Administrator.

## 2. Technology Stack
- Backend: Python, FastAPI
- Frontend: React web application
- Data store: relational DB (SQLite for local dev), accessed via an ORM
- Certificates: server-generated PDF

## 3. Roles and Authentication
- Email + password sign-in (hashed passwords, token-based sessions).
- Anyone can self-register and **choose any role** (Learner, Instructor, or Administrator) at registration (per answer to Q3).
- Role-based access control enforced on the backend for every endpoint.
- Note: open self-selection of the Administrator role means any user can obtain admin rights; this is accepted by the requester for this simple build. Flagged as a risk.

## 4. Functional Requirements

### Learner
- FR-L1: Browse and search the published course catalog.
- FR-L2: View course details (description, lessons, assessment).
- FR-L3: Enroll in / unenroll from a course.
- FR-L4: View lessons and mark each lesson complete.
- FR-L5: See progress per course (% lessons complete, assessment status) and a "My courses" dashboard.
- FR-L6: Take a course assessment: multiple-choice quiz, auto-graded, with a pass mark (default 70%); retakes allowed; best and latest scores shown.
- FR-L7: When all lessons are complete AND the assessment is passed, a completion certificate is issued with a unique certificate ID.
- FR-L8: Download the certificate as a PDF; list earned certificates.

### Instructor
- FR-I1: Create, edit, publish/unpublish and delete own courses.
- FR-I2: Manage lessons (title, text content, order) within a course.
- FR-I3: Create/edit one multiple-choice assessment per course (questions, options, correct answer, pass mark).
- FR-I4: View enrolled learners for own courses with progress and assessment results.

### Administrator
- FR-A1: List, search, create, edit, deactivate/reactivate users and change user roles.
- FR-A2: List all courses; edit, unpublish or delete any course.
- FR-A3: View basic platform totals (users by role, courses, enrollments, certificates).

## 5. Non-Functional Requirements (kept simple)
- Passwords hashed (bcrypt); inputs validated server-side; consistent JSON error responses.
- Responsive, polished UI with designed empty/loading/error states.
- Automated tests for core API flows (auth, enrollment, progress, grading, certificate issuance).
- Local run with a single command per service; frontend configured to reach the backend without manual wiring.

## 6. Out of Scope
Payments, video hosting/uploads, discussion forums, email notifications, SSO/MFA, multi-tenancy, deployment infrastructure.

## 7. Key Entities
User, Course, Lesson, Enrollment, LessonProgress, Assessment, Question, Option, Attempt, Certificate.

## 8. Assumptions
- Lesson content is text/markdown (optionally an external link).
- One assessment per course; a course without an assessment is completed once all lessons are done.
- Deleting a course with enrollments is allowed for admins/owners with confirmation; certificates already issued remain valid.
