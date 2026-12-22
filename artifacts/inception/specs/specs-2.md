# Requirements Document: Meridian Learning Portal (Version 2)

## Intent Analysis
- **User Request**: Build a Learning Management System with three roles (Learner, Instructor and Administrator). Version 2 adds a public certificate verification page.
- **Request Type**: Enhancement to the version 1 portal
- **Scope Estimate**: Version 2 touches the web frontend, the API and the certificate PDF. Minimal requirements depth.
- **Complexity Estimate**: Simple implementation path
- **Workflow Type**: Simple (target under 20 minutes)

## Functional Requirements

### Accounts and Roles
- **FR-01**: Users sign in and sign out with email and password.
- **FR-02**: Learners can register themselves. Self-registration only ever creates a Learner.
- **FR-03**: Administrators create Instructor and Administrator accounts.
- **FR-04**: Administrators can view, edit and deactivate users. Deactivated users cannot sign in.
- **FR-05**: Each role can access only its own permitted pages and actions, enforced by the API. The certificate verification page (FR-14) is public.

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

### Certificate Verification (new in version 2)
- **FR-14**: Anyone can check a certificate by its certificate ID on a public page, without signing in. The certificate ID is the number already on each certificate.
- **FR-15**: A valid ID shows the learner name, course title, completion date and certificate ID, and nothing else. Name and title are those recorded when the certificate was issued.
- **FR-16**: An unknown ID shows a clear "certificate not found" message.
- **FR-17**: A certificate stays valid if the learner is later deactivated, or the course is unpublished or removed.
- **FR-18**: Visitors can type an ID on the page or open a direct link to a certificate's result.
- **FR-19**: New PDF downloads print the verification page's web address, including for certificates issued before version 2. Copies downloaded earlier do not change.

## Non-Functional Requirements
- **Security**: Passwords stored as salted hashes; authenticated sessions that expire; server-side role and ownership checks; input validation; quiz answer keys never sent to learners before submission.
- **Public lookup protection**: The number of verification lookups one visitor can make in a short period is limited. A visitor over the limit is asked to try again later. The exact limit is set during design.
- **Privacy**: The public lookup finds a certificate only by its exact ID. It offers no search or listing, and never returns email addresses, account status, progress or quiz scores.
- **Usability**: Clean, responsive interface with clear loading, empty and error states.
- **Performance**: Common pages and API calls respond within about 2 seconds under light load.
- **Maintainability**: TypeScript with automated tests for core rules (access control, grading, progress, certificate eligibility, certificate verification and the lookup limit).

## User Scenarios
1. A learner registers, enrolls in a course, completes the lessons, passes the quizzes and downloads the certificate.
2. An instructor builds a course with lessons and a quiz, publishes it and monitors learner progress.
3. An administrator creates an instructor account, manages users and unpublishes a course.
4. A learner fails a quiz and retakes it; no certificate is issued until it is passed.
5. A visitor with no account enters the certificate ID from a learner's certificate and sees that the learner completed the course.
6. A visitor enters an ID that does not exist and is told no certificate was found.

## Technical Stack
- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express
- **Database**: PostgreSQL

## Defaults Assumed (change if needed)
- Each quiz has a pass mark set by the instructor (default 70%), with unlimited retakes.
- The first Administrator account is created by a setup script.
- Certificates cannot be revoked.
- Verification lookups are not recorded or reported to the learner.
- Out of scope: Single Sign-On, payments, file uploads, manually graded assignments, email notifications, self-service password reset and QR codes on certificates.

## Deployment & Operations
- The portal runs locally for development. The hosting target and deployment approach are decided in the Release phase.
- The web address printed on certificates comes from configuration, so it can match the hosting target.

## Success Criteria
- All scenarios above work end to end.
- Users cannot access pages or data outside their role.
- A certificate is issued only when all lessons are complete and all quizzes are passed.
- A valid certificate ID can be verified without signing in, and no other learner information is exposed.
