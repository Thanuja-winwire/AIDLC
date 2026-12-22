# Requirements Document: Meridian Learning Portal

## Intent Analysis
- **User Request**: Build a Learning Management System with three roles: Learner, Instructor and Administrator
- **Request Type**: Greenfield (new project)
- **Scope Estimate**: Multiple components (web frontend, API, database), Minimal requirements depth
- **Complexity Estimate**: Simple implementation path
- **Workflow Type**: Simple (target under 20 minutes)

## Functional Requirements

### Accounts and Roles
- **FR-01**: Users sign in and sign out with email and password.
- **FR-02**: Learners can register themselves. Self-registration only ever creates a Learner.
- **FR-03**: Administrators create Instructor and Administrator accounts.
- **FR-04**: Administrators can view, edit and deactivate users. Deactivated users cannot sign in.
- **FR-05**: Each role can access only its own permitted pages and actions, enforced by the API.

### Courses
- **FR-06**: Instructors create and edit their own courses, with ordered lessons (text and video links) and multiple-choice quizzes.
- **FR-07**: Instructors publish or unpublish their courses. Only published courses appear in the catalog.
- **FR-08**: Administrators can view, edit, unpublish and remove any course.

### Learning
- **FR-09**: Learners browse the course catalog, view course details and enroll.
- **FR-10**: Learners read lessons, mark them complete and see their progress for each enrolled course.
- **FR-11**: Learners take quizzes, which are graded automatically and show the score immediately.
- **FR-12**: A learner earns a certificate once all lessons are complete and every quiz is passed, and can download it as a PDF.

### Instructor Reporting
- **FR-13**: Instructors view enrolled learners, lesson progress, quiz results and completion status for their own courses only.

## Non-Functional Requirements
- **Security**: Passwords stored as salted hashes; authenticated sessions that expire; server-side role and ownership checks; input validation; quiz answer keys never sent to learners before submission.
- **Usability**: Clean, responsive interface with clear loading, empty and error states.
- **Performance**: Common pages and API calls respond within about 2 seconds under light load.
- **Maintainability**: TypeScript with automated tests for core rules (access control, grading, progress, certificate eligibility).

## User Scenarios
1. A learner registers, enrolls in a course, completes the lessons, passes the quizzes and downloads the certificate.
2. An instructor builds a course with lessons and a quiz, publishes it and monitors learner progress.
3. An administrator creates an instructor account, manages users and unpublishes a course.
4. A learner fails a quiz and retakes it; no certificate is issued until it is passed.

## Technical Stack
- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express
- **Database**: PostgreSQL

## Defaults Assumed (change if needed)
- Each quiz has a pass mark set by the instructor (default 70%), with unlimited retakes.
- The first Administrator account is created by a setup script.
- Out of scope: Single Sign-On, payments, file uploads, manually graded assignments, email notifications and self-service password reset.

## Deployment & Operations
- The portal runs locally for development. The hosting target and deployment approach are decided in the Release phase.

## Success Criteria
- All three scenarios for learner, instructor and administrator work end to end.
- Users cannot access pages or data outside their role.
- A certificate is issued only when all lessons are complete and all quizzes are passed.
