# Domain Entities — Frontend (view models)

All fields are snake_case, as received from the API. There is no client-side persistence except the token.

| View model | Fields | Source |
|---|---|---|
| Session | token, user | localStorage and /auth/me |
| User | id, email, full_name, role, is_active?, created_at? | /auth/me, /admin/users |
| CatalogCourse | id, title, description, instructor_name, lesson_count, has_assessment | /courses |
| CourseDetail | id, title, description, instructor_name, lessons[{id,title,position}], assessment{id,title,pass_mark,question_count}\|null, is_enrolled | /courses/{id} |
| MyCourse | course_id, title, percent_complete, completed_lessons, total_lessons, assessment_status, certificate_id\|null | /enrollments/me |
| LearnCourse | id, title, description, lessons[{id,title,content,external_url,position,completed}], percent_complete, assessment_status | /learn/courses/{id} |
| Quiz | id, title, pass_mark, questions[{id,text,options[{id,text}]}] | /courses/{id}/quiz |
| QuizDraft | answers: {question_id: option_id} | local |
| AttemptResult | id, score, passed, pass_mark, certificate_id\|null, created_at | POST attempts |
| AttemptSummary | best_score, latest_score, attempt_count, passed | attempts/summary |
| Certificate | id, certificate_code, course_title, issued_at | /certificates/me |
| InstructorCourse | id, title, description, is_published, lesson_count, enrollment_count | /instructor/courses |
| EditorCourse | id, title, description, is_published, lessons[{id,title,content,external_url,position}] | /instructor/courses/{id} |
| AssessmentDraft | title, pass_mark, questions[{text, options[{text,is_correct}]}] | local form state |
| RosterRow | user_id, full_name, email, percent_complete, best_score\|null, certificate_issued, enrolled_at | roster |
| AdminCourse | id, title, instructor_name, is_published, enrollment_count | /admin/courses |
| Totals | users_by_role{learner,instructor,admin}, courses, enrollments, certificates | /admin/totals |
| ApiError | status, detail | api client |
