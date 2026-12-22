# Services: Meridian Learning Portal

## Layering
`Route (validate input) -> Access Control -> Service (rules) -> Repository (Prisma) -> PostgreSQL`

Routes hold no business rules, and only repositories use Prisma.

| Service | Owns | Calls |
|---|---|---|
| AccountService | Registration, sign-in, sessions | UserRepository, SessionRepository, PasswordHasher |
| UserService | User administration | UserRepository, SessionRepository, PasswordHasher |
| CourseService | Courses, lessons, publishing, removal | CourseRepository |
| QuizService | Quiz authoring and grading | QuizRepository, LearningService (enrollment check), CertificateService |
| LearningService | Catalog, enrollment, progress | LearningRepository, CourseRepository, CertificateService |
| CertificateService | Eligibility, issuing, PDF | CertificateRepository, PdfRenderer |
| ReportingService | Instructor progress view | ReportingRepository |

Eligibility is decided in one place, CertificateService, which reads lessons, completions, quizzes and attempts through its own repository. It does not call LearningService or QuizService, so there is no cycle.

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

**Deactivating a user**
1. Refuse if the administrator is targeting their own account.
2. In one transaction, mark the user inactive and delete their sessions.

**Removing a course**
1. Mark the course removed (soft delete). All course queries exclude it.
2. Keep enrollments, progress, attempts and certificates.

## Consistency
- A unique constraint on learner and course prevents duplicate enrollments and certificates, including concurrent requests.
- A certificate stores the learner name, course title and completion date when issued, so later edits or removal do not change it.
