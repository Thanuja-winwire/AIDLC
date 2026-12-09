# Component Methods — Meridian Learning Portal

Signatures only; business rules are detailed in Functional Design. `db` is a SQLAlchemy `Session`; `user` is the authenticated `User`.

## core
- `hash_password(plain: str) -> str` / `verify_password(plain: str, hashed: str) -> bool`
- `create_access_token(user_id: int, role: str) -> str` / `decode_access_token(token: str) -> dict`
- `get_db() -> Iterator[Session]`
- `get_current_user(token, db) -> User` — 401 if missing/invalid/inactive
- `require_role(*roles: str) -> Callable` — 403 on wrong role

## auth (service)
- `register(db, data: RegisterIn) -> User`
- `authenticate(db, email: str, password: str) -> User`
- `login(db, data: LoginIn) -> TokenOut`

## courses (service)
- `search_published(db, q: str | None) -> list[Course]`
- `get_course_detail(db, course_id: int, user) -> Course`
- `create_course / update_course / delete_course / set_published(db, user, ...) -> Course`
- `list_own_courses(db, user) -> list[Course]`
- `add_lesson / update_lesson / delete_lesson(db, user, ...) -> Lesson`
- `reorder_lessons(db, user, course_id: int, lesson_ids: list[int]) -> list[Lesson]`
- `assert_can_manage(course: Course, user) -> None` — owner or admin

## enrollment (service)
- `enroll(db, user, course_id: int) -> Enrollment`
- `unenroll(db, user, course_id: int) -> None`
- `list_my_courses(db, user) -> list[EnrollmentSummary]`
- `get_course_for_learning(db, user, course_id: int) -> CourseLearningOut`
- `complete_lesson(db, user, lesson_id: int) -> ProgressOut` — calls `certificates.evaluate_and_issue`
- `compute_progress(db, enrollment: Enrollment) -> ProgressOut`

## assessments (service)
- `upsert_assessment(db, user, course_id: int, data: AssessmentIn) -> Assessment`
- `get_assessment_for_instructor(db, user, course_id: int) -> AssessmentOut`
- `get_quiz_for_learner(db, user, course_id: int) -> QuizOut` — no correct flags
- `submit_attempt(db, user, course_id: int, answers: dict[int,int]) -> AttemptOut` — calls `certificates.evaluate_and_issue` on pass
- `get_attempt_summary(db, user, course_id: int) -> AttemptSummaryOut`

## certificates (service)
- `evaluate_and_issue(db, enrollment: Enrollment) -> Certificate | None` — idempotent
- `list_certificates(db, user) -> list[Certificate]`
- `get_certificate_for_download(db, user, cert_id: int) -> Certificate`
- `render_certificate_pdf(cert: Certificate) -> bytes`

## instructor (service)
- `get_roster(db, user, course_id: int) -> list[RosterRow]`

## admin (service)
- `list_users(db, q, role) -> list[User]`; `create_user / update_user(db, ...) -> User`
- `list_all_courses(db) -> list[Course]`; `admin_update_course / admin_delete_course(db, ...)`
- `get_totals(db) -> TotalsOut`

## frontend api module
One function per endpoint, e.g. `login(body)`, `register(body)`, `getCourses(q)`, `enroll(courseId)`, `completeLesson(lessonId)`, `submitAttempt(courseId, answers)`, `downloadCertificate(id)`. React Query hooks wrap them (`useCourses`, `useMyCourses`, ...).
