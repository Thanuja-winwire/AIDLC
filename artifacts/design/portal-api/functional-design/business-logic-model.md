# Business Logic Model: Portal API

Rule numbers refer to `business-rules.md`.

## Certificate Evaluation
`issueIfEligible(learnerId, courseId)` is the only place certificates are created.

1. If a certificate already exists, return it.
2. Check eligibility (BR-33). If not met, return null.
3. Create the certificate with a number of the form `MLP-<year>-<8 random characters>`, copying the learner name and course title.
4. If another request created it first, return that one. If the number is taken, generate another.

### When it runs

| Trigger | Scope |
|---|---|
| Lesson completion | That course |
| Quiz attempt | That course |
| Opening a course (course page or learning view) | That course, if enrolled |
| My courses | Every enrolled course without a certificate |
| My certificates | Every enrolled course without a certificate |

The last three cover learners who become eligible because an instructor removed a lesson or quiz. Evaluation runs before the response is built, so progress and certificates agree. Until the learner visits one of these, the instructor's report shows the course as not completed.

## Workflows

### Register and sign in
1. Validate and normalize the input.
2. Register: check the email is free, hash the password, create the Learner. Sign in: find the user, verify the password, check the account is active (BR-03).
3. Create a session with a random token, store its hash, and send the token in the cookie.

### Enroll
1. Find the course; removed gives 404.
2. If already enrolled, return the enrollment (200).
3. If unpublished, return 404.
4. Create the enrollment (201). A concurrent duplicate returns the existing one (200).

### Complete a lesson
1. Check course access and enrollment.
2. Check the lesson is current and belongs to the course.
3. Record the completion.
4. Evaluate the certificate.
5. Return progress and the certificate or null.

### Submit a quiz
1. Check course access, enrollment and that the quiz is current.
2. Check the answers against the current questions (BR-27, then BR-28).
3. Grade (BR-29) and store the attempt.
4. Evaluate the certificate.
5. Return `scorePercent`, `passed` (this attempt), `hasPassed` (any attempt), progress and the certificate or null.

### Save a quiz
1. Check ownership or administrator role.
2. In one transaction, update the title and pass mark and replace all questions and options.

### Change publication or remove a lesson
The check for a current lesson (BR-14, BR-15) and the change happen in one transaction that locks the course, so two simultaneous requests cannot leave a published course with no lessons.

### Deactivate a user
1. Refuse self-deactivation.
2. In one transaction, confirm the actor is still active, mark the target inactive and delete their sessions.

### Remove a course
Set `removedAt`. Enrollments, completions, attempts and certificates are kept.

### Certificate PDF
Find the certificate by id and owner, then render the stored name, title, date and number. Current course or user data is not read.

## List Ordering

| List | Order |
|---|---|
| Users, report learners | Name |
| Catalog, My courses, managed courses | Title |
| Lessons, questions, options | Position |
| Quizzes | Creation time |
| Certificates | Newest first |

## Error Handling
- Expected failures return the codes in `app-architecture.md` with a readable message.
- Unexpected failures return 500 `INTERNAL_ERROR` without internal details, and are logged on the server.
- A failed transaction leaves no partial changes.

## Story Coverage

| Story | Covered by |
|---|---|
| US-01, US-02 | Register and sign in; BR-01 to BR-06 |
| US-03 | Enroll; BR-21 to BR-23 |
| US-04 | Complete a lesson; BR-24 to BR-26 |
| US-05 | Submit a quiz; BR-27 to BR-32 |
| US-06 | Certificate evaluation; BR-33 to BR-39 |
| US-07 to US-09 | Save a quiz, publication; BR-13 to BR-20 |
| US-10 | BR-40 to BR-42 |
| US-11, US-12 | Deactivate a user; BR-07 to BR-12 |
| US-13 | Remove a course; BR-11, BR-13 |
