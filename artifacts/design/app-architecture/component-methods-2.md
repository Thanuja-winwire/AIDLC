# Component Methods: Meridian Learning Portal (Version 2)

Signatures of the service layer in portal-api. Data types are defined in the endpoint contract in `app-architecture-2.md`. Detailed rules are set in Functional Design.

`Actor` is the signed-in user: `{ id, role }`.

## Access Control
| Method | Purpose |
|---|---|
| `requireAuth()` | Load the session and reject signed-out or deactivated users |
| `requireRole(...roles: Role[])` | Reject roles not permitted |
| `assertOwner(actor: Actor, course: Course): void` | Owning instructor only |
| `assertOwnerOrAdmin(actor: Actor, course: Course): void` | Owning instructor or any administrator |
| `assertEnrolled(learnerId: string, courseId: string): Promise<Enrollment>` | Enrolled learners only |

## Accounts
| Method | Purpose |
|---|---|
| `register(input: RegisterInput): Promise<AuthResult>` | Create a Learner and start a session |
| `login(email: string, password: string): Promise<AuthResult>` | Verify credentials and start a session |
| `logout(token: string): Promise<void>` | End the session |
| `resolveSession(token: string): Promise<User \| null>` | Return the user for a live session |

`AuthResult` is `{ user: User, token: string }`. The token goes only into the cookie.

## Users
| Method | Purpose |
|---|---|
| `listUsers(): Promise<User[]>` | All users with role and status |
| `createStaff(input: CreateStaffInput): Promise<User>` | Create an Instructor or Administrator |
| `updateUser(userId: string, input: UpdateUserInput): Promise<User>` | Edit name and email |
| `deactivate(actor: Actor, userId: string): Promise<User>` | Deactivate and end all sessions |
| `ensureFirstAdmin(input: StaffSeed): Promise<'created' \| 'exists'>` | Used by the setup script |

## Courses
| Method | Purpose |
|---|---|
| `listManaged(actor: Actor): Promise<ManagedCourseSummary[]>` | Own courses, or all for an administrator |
| `getManaged(actor: Actor, courseId: string): Promise<ManagedCourse>` | Full course for editing |
| `create(actor: Actor, input: CourseInput): Promise<ManagedCourse>` | New unpublished course |
| `update(actor: Actor, courseId: string, input: Partial<CourseInput>): Promise<ManagedCourse>` | Edit details |
| `addLesson(actor, courseId, input: LessonInput): Promise<Lesson>` | Append a lesson |
| `updateLesson(actor, courseId, lessonId, input: LessonInput): Promise<Lesson>` | Edit a lesson |
| `removeLesson(actor, courseId, lessonId): Promise<void>` | Remove a lesson, keeping progress records |
| `reorderLessons(actor, courseId, lessonIds: string[]): Promise<Lesson[]>` | Set lesson order |
| `publish(actor: Actor, courseId: string): Promise<ManagedCourse>` | Owner only, needs a lesson |
| `unpublish(actor: Actor, courseId: string): Promise<ManagedCourse>` | Owner or administrator |
| `remove(actor: Actor, courseId: string): Promise<void>` | Administrator only, keeps records |

## Quizzes
| Method | Purpose |
|---|---|
| `createQuiz(actor, courseId, input: QuizInput): Promise<ManagedQuiz>` | Add a quiz |
| `replaceQuiz(actor, courseId, quizId, input: QuizInput): Promise<ManagedQuiz>` | Edit a quiz and its questions |
| `removeQuiz(actor, courseId, quizId): Promise<void>` | Remove a quiz, keeping attempts |
| `getForLearner(learnerId, courseId, quizId): Promise<LearnerQuiz>` | Questions without answer keys |
| `submitAttempt(learnerId, courseId, quizId, answers: Answer[]): Promise<AttemptResponse>` | Grade, record and check for a certificate |

## Learning
| Method | Purpose |
|---|---|
| `listCatalog(learnerId): Promise<CatalogCourse[]>` | Published courses |
| `getCourseDetail(learnerId, courseId): Promise<CourseDetail>` | Description and outline |
| `enroll(learnerId, courseId): Promise<{ enrollment: Enrollment, created: boolean }>` | Enroll once |
| `listMyCourses(learnerId): Promise<MyCourse[]>` | Enrolled courses with progress |
| `getLearnView(learnerId, courseId): Promise<LearnView>` | Lessons and quiz status |
| `completeLesson(learnerId, courseId, lessonId): Promise<CompletionResponse>` | Record completion and check for a certificate |
| `getProgress(learnerId, courseId): Promise<Progress>` | Lesson and quiz progress |

## Certificates
| Method | Purpose |
|---|---|
| `issueIfEligible(learnerId, courseId): Promise<CertificateRecord \| null>` | Issue once when all requirements are met |
| `listForLearner(learnerId): Promise<Certificate[]>` | Learner's certificates |
| `pdf(learnerId, certificateId): Promise<{ number: string, content: Buffer }>` | PDF for the certificate's owner only, now with the verification address |
| `renderCertificate(content, verificationUrl): Promise<Buffer>` | PDF layout; prints the address |

`CertificateRepository` gains `findByNumber(number: string): Promise<CertificateRecord | null>`, an exact match on the unique number.

## Verification (new)
| Method | Purpose |
|---|---|
| `verify(certificateNumber: string): Promise<VerifiedCertificate>` | Return the four public fields, or fail with `NOT_FOUND` |

## Lookup Limiter (new)
| Method | Purpose |
|---|---|
| `check(visitorKey: string): { allowed: boolean, retryAfterSeconds: number }` | Count one lookup and say whether it may proceed |
| `limitLookups(limiter)` | Middleware that applies `check` to the request's client address and responds 429 when over |

The limiter takes the same injectable `now()` clock as the services, so its window can be tested.

## portal-web API Client
One function per endpoint, grouped as `authApi`, `usersApi`, `manageApi`, `learnApi`, `certificatesApi` and the new `verifyApi` (`verifyApi.lookup(certificateNumber)`). Each returns the typed response or throws `ApiError { status, code, message, fields? }`.
