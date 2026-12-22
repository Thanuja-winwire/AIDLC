# Business Logic Model: Portal API (Version 2)

Rule numbers refer to `business-rules-2.md`.

Version 2 adds the certificate lookup and lookup limit workflows and the printed address on the PDF. The other workflows are unchanged.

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

The last three cover learners who become eligible because an instructor removed a lesson or quiz. Evaluation runs before the response is built, so progress and certificates agree. Until the learner visits one of these, the instructor's report shows the course as not completed. A certificate lookup never runs evaluation (BR-48).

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
1. Find the certificate by id and owner.
2. Render the stored name, title, date and number. Current course or user data is not read.
3. Add the line "Verify this certificate at" followed by the configured address (BR-53).

### Verify a certificate (new)
1. Mark the response as not to be cached. This applies to every outcome.
2. Apply the lookup limit to the client address. Over the limit, return 429 and stop.
3. Trim the number and convert it to upper case.
4. If it is not in the certificate number form, return 404.
5. Find the certificate by its exact number. If there is none, return 404.
6. Return number, learner name, course title and completion date (BR-46).

An empty number does not reach the lookup: the request matches no endpoint and gets an ordinary 404. Portal Web does not submit an empty ID.

The response always carries the stored, upper-case number, even if the visitor typed it differently.

### Apply the lookup limit (new)
1. Take the client address from the connection, or from the proxy chain trusted through `TRUST_PROXY_HOPS`.
2. Discard that address's lookup times that are 60 seconds old or older.
3. If 10 remain, refuse. `Retry-After` is the whole seconds, rounded up, until the oldest one reaches 60 seconds old.
4. Otherwise record the current time and allow the lookup.
5. Discard records of addresses with no recent lookups, so memory does not keep growing.

The limit uses an injectable clock, so tests can move through the period without waiting.

**Known limits:** counts reset when the API restarts and are not shared between API instances. A visitor able to change address gets a new allowance.

## List Ordering

| List | Order |
|---|---|
| Users, report learners | Name |
| Catalog, My courses, managed courses | Title |
| Lessons, questions, options | Position |
| Quizzes | Creation time |
| Certificates | Newest first |

## Error Handling
- Expected failures return the codes in `app-architecture-2.md` with a readable message.
- Unexpected failures return 500 `INTERNAL_ERROR` without internal details, and are logged on the server.
- A failed transaction leaves no partial changes.
- A lookup that fails unexpectedly returns 500, never 404, so a fault is not reported as "certificate not found".

| Lookup outcome | Response |
|---|---|
| Found | 200 with the four fields |
| Unknown or badly formed number | 404 `NOT_FOUND` |
| Over the limit | 429 `RATE_LIMITED` with `Retry-After` |
| Unexpected failure | 500 `INTERNAL_ERROR` |

## Test Scenarios for Version 2

| Scenario | Expected |
|---|---|
| Exact number, then the same number in lower case with spaces | Both found |
| Response fields for a found certificate | Exactly the four fields |
| Unknown, badly formed and partial numbers | Same 404 |
| Learner deactivated and renamed; course renamed, unpublished and removed | Still found, with the original name and title |
| 10 lookups within 60 seconds, then an 11th | 11th gets 429 with `Retry-After` |
| Lookup after the period passes, including after refused requests | Allowed |
| Sign-in while over the lookup limit | Works |
| New PDF for a version 1 certificate | One page, with the address |

## Story Coverage

| Story | Covered by |
|---|---|
| US-01 | Register and sign in; BR-01 to BR-06 |
| US-02 | Register and sign in; BR-01 to BR-06, BR-43 |
| US-03 | Enroll; BR-21 to BR-23 |
| US-04 | Complete a lesson; BR-24 to BR-26 |
| US-05 | Submit a quiz; BR-27 to BR-32 |
| US-06 | Certificate evaluation and PDF; BR-33 to BR-39, BR-53, BR-54 |
| US-07 to US-09 | Save a quiz, publication; BR-13 to BR-20 |
| US-10 | BR-40 to BR-42 |
| US-11, US-12 | Deactivate a user; BR-07 to BR-12 |
| US-13 | Remove a course; BR-11, BR-13 |
| US-14, US-15 | Verify a certificate; BR-43 to BR-48 |
| US-16 | Apply the lookup limit; BR-49 to BR-52 |
