# Business Logic Model — Frontend

UI flows, route guards and data flow. Endpoints are from `code-map.md`. Server-owned rules (progress, grading, certificates) are never re-implemented in the client.

## Routes and guards (US-02)
| Route | Role | Page |
|---|---|---|
| /login, /register | public | Login, Register |
| /catalog, /catalog/:id | learner | Catalog, CourseDetail |
| /my-courses | learner | MyCourses |
| /learn/:courseId | learner | LessonView |
| /learn/:courseId/quiz | learner | Quiz |
| /certificates | learner | Certificates |
| /instructor/courses | instructor | InstructorCourses |
| /instructor/courses/:id | instructor | CourseEditor |
| /instructor/courses/:id/assessment | instructor | AssessmentEditor |
| /instructor/courses/:id/roster | instructor | Roster |
| /admin | admin | AdminDashboard |
| /admin/users | admin | AdminUsers |
| /admin/courses | admin | AdminCourses |

- `/` redirects by role: learner to /catalog, instructor to /instructor/courses, admin to /admin.
- RequireRole sends an unauthenticated user to /login. A user with the wrong role is redirected to their own landing page.
- The nav shows only the current role's links (US-02 AC2).

## Session
1. On load, read `meridian_token`. If present, call `/auth/me` to restore the user. While that runs, show a full-page spinner.
2. Login stores the token and the user, then navigates to the role landing page.
3. Logout clears the token and the query cache.
4. Any 401 from the API client clears the token and redirects to /login with a "Your session expired. Please sign in again." message (not on the login call itself).

## Learner flows
- **Catalog**: a debounced search box (300 ms) drives `GET /courses?q=`. States are loading skeletons, a designed empty state ("No courses match") and an error state with retry.
- **Course detail**: shows the outline and assessment info. The primary action is Enroll when not enrolled, or Continue when enrolled. Unenroll is a secondary action behind a ConfirmDialog. After enroll or unenroll, invalidate the course, my-courses and catalog queries.
- **My courses**: cards with a progress bar, "x of y lessons", a status badge (No quiz / Not taken / Failed / Passed) and a certificate link when one exists.
- **Lesson player**: a side list of lessons with completion ticks, and the current lesson shown alone. Previous and Next buttons move through lessons. Mark complete calls `POST /lessons/{id}/complete`, updates the progress bar and ticks, and shows a success toast with a certificate link when `certificate_id` is returned. A completed lesson shows a "Completed" state, and the button is disabled. The first incomplete lesson is selected when the player opens. The current lesson is kept in the URL query (`?lesson=id`).
- **Quiz**: all questions appear on one page as radio groups. Submit is disabled until every question has an answer. After submit, a result panel shows the score, a pass/fail badge, the pass mark, a Retake button, and a certificate link when `certificate_id` is set. Best and latest scores come from `/attempts/summary`. A course with no quiz shows "This course has no assessment".
- **Certificates**: a list of cards with course, date and code, and a Download PDF button. The download fetches with the Bearer token, receives a blob and triggers a browser download.

## Instructor flows
- **My courses**: a list with published state and counts, a New course dialog, publish/unpublish toggle and delete with confirmation.
- **Course editor**: a details form (title, description) and a lessons list. Each lesson has Edit, Delete, Move up and Move down. Move up/down swaps two neighbours locally and calls `PUT .../lessons/order`. The first lesson's Up button and the last lesson's Down button are disabled. A lesson form has title, content and an optional URL.
- **Assessment editor**: one form with title, pass mark, and a list of questions. Each question has text and options with a "correct" radio. Add/remove question, add/remove option (minimum 2). Save sends everything in one `PUT`. Unsaved changes are indicated.
- **Roster**: a table with learner, percent bar, best score and a certificate badge. It has an empty state.

## Admin flows
- **Dashboard**: stat cards from `/admin/totals`.
- **Users**: search and role filter, a table with inline role select, an active toggle and a Create user dialog. Server 409 safety errors appear as a toast message.
- **Courses**: a table with publish toggle, edit dialog and delete with confirmation.

## Data flow
- React Query owns all server state, with one query key per endpoint plus parameters.
- Mutations invalidate the related keys.
- Local state is limited to forms, dialogs and the selected lesson.
- The only persisted client data is the token in localStorage.
