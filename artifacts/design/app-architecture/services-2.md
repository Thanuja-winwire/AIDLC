# Services: Meridian Learning Portal (Version 2)

## Layering
`Route (validate input) -> Access Control -> Service (rules) -> Repository (Prisma) -> PostgreSQL`

Routes hold no business rules, and only repositories use Prisma. The public lookup replaces the Access Control step with the Lookup Limiter.

| Service | Owns | Calls |
|---|---|---|
| AccountService | Registration, sign-in, sessions | UserRepository, SessionRepository, PasswordHasher |
| UserService | User administration | UserRepository, SessionRepository, PasswordHasher |
| CourseService | Courses, lessons, publishing, removal | CourseRepository, QuizRepository |
| QuizService | Quiz authoring and grading | QuizRepository, CourseRepository, LearningRepository, CertificateService |
| LearningService | Catalog, enrollment, progress | LearningRepository, CourseRepository, QuizRepository, CertificateService |
| CertificateService | Eligibility, issuing, PDF | CertificateRepository, Course, Quiz, Learning and User repositories, PdfRenderer |
| **VerificationService** (new) | Public certificate lookup | CertificateRepository |
| ReportingService | Instructor progress view | CourseRepository, QuizRepository, ReportingRepository |

Eligibility is decided in one place, CertificateService. It does not call LearningService or QuizService, so there is no cycle. VerificationService only reads: it never issues or changes a certificate.

## Orchestration

**Completing a lesson**
1. Check the learner is enrolled and the lesson belongs to the course.
2. Record the completion (repeating it changes nothing).
3. `CertificateService.issueIfEligible`.
4. Return the progress and any certificate.

**Submitting a quiz**
1. Check enrollment and that every current question is answered.
2. Grade on the server and store the attempt.
3. `CertificateService.issueIfEligible`.
4. Return the score, pass or fail, and any certificate. Correct answers are never returned.

**Verifying a certificate (new)**
1. The Lookup Limiter counts the request. Over the limit, respond 429 without touching the database.
2. `VerificationService.verify` finds the certificate by its exact number.
3. No match, including a badly formed number, gives `NOT_FOUND`.
4. A match returns only the number, learner name, course title and completion date, taken from the certificate record. The current user and course are not read, so deactivation, renaming, unpublishing and removal have no effect.

**Downloading a certificate PDF**
1. Find the certificate owned by the signed-in learner.
2. Render it with the configured verification page address, including certificates issued before version 2.

**Deactivating a user**
1. Refuse if the administrator is targeting their own account.
2. In one transaction, mark the user inactive and delete their sessions.

**Removing a course**
1. Mark the course removed (soft delete). All course queries exclude it.
2. Keep enrollments, progress, attempts and certificates.

## Consistency
- A unique constraint on learner and course prevents duplicate enrollments and certificates, including concurrent requests.
- A certificate stores the learner name, course title and completion date when issued, so later edits or removal do not change it.
- The certificate number is unique, so a lookup matches at most one certificate.
