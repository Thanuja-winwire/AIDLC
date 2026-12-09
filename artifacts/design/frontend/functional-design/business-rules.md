# Business Rules — Frontend

The server is authoritative. These rules give fast feedback and enforce the UX.

## Form validation
| Form | Rules |
|---|---|
| Register | Email format; password 8+ characters; full name 1-100; role is required (select, default Learner) |
| Login | Email and password are required |
| Course | Title required, max 200 |
| Lesson | Title required; URL optional, must start with http:// or https:// |
| Assessment | Title required; pass mark integer 0-100; at least 1 question; each question has text, 2+ options with text, and exactly one correct; no blank option text |
| Admin create user | Same as Register |
- Errors appear inline under the field. A server `detail` message is shown in a form-level alert.
- Submit buttons are disabled while a request is pending (prevents double submission).

## Routing and roles
- FE-R1: Only role-appropriate routes and nav items render. A wrong-role URL redirects to the user's landing page.
- FE-R2: Unauthenticated access redirects to /login. After login the user goes to their role landing page.
- FE-R3: A 401 clears the session and redirects to /login with a "session expired" notice.
- FE-R4: A 403 on a page shows an access-denied state. A 404 shows a not-found state.

## State and display
- FE-S1: Progress percent is shown exactly as the server returns it (floored).
- FE-S2: The quiz submit button is disabled until every question has a selected option.
- FE-S3: The quiz never shows correct answers. Only the result panel shows score and pass/fail.
- FE-S4: Lesson content is rendered as plain text with line breaks preserved (`whitespace-pre-wrap`), never as HTML or markdown. The external link opens in a new tab with `rel="noopener noreferrer"`.
- FE-S5: Destructive actions (unenroll, delete course, delete lesson) use a ConfirmDialog.
- FE-S6: The course editor's Publish control is disabled with a hint when the course has no lessons.
- FE-S7: The admin UI disables the controls for deactivating or demoting your own account. The server also enforces this.
- FE-S8: Every data view has loading, empty and error states.
- FE-S9: The Administrator option on the Register form shows a short caution that it grants full control.
