# Code Map — Meridian Learning Portal

Code root is `code/`. Backend in `code/backend/`, frontend in `code/frontend/`. No other top-level folders.

## Files
```
backend/requirements.txt                 # fastapi, uvicorn, sqlalchemy, pydantic[email], python-jose, bcrypt, reportlab, pytest, httpx
backend/app/__init__.py
backend/app/main.py                      # FastAPI app factory, CORS, registers routers, error handler, create tables
backend/app/core/config.py               # settings (DATABASE_URL, SECRET_KEY, token minutes)
backend/app/core/database.py             # engine, SessionLocal, Base, get_db
backend/app/core/security.py             # hash/verify password, create/decode JWT
backend/app/core/deps.py                 # get_current_user, require_role
backend/app/core/errors.py               # AppError and handlers
backend/app/models.py                    # all ORM models
backend/app/auth/{router,service,schemas}.py
backend/app/courses/{router,service,schemas}.py
backend/app/enrollment/{router,service,schemas}.py
backend/app/assessments/{router,service,schemas}.py
backend/app/certificates/{router,service,schemas,pdf}.py   # pdf.py = ReportLab rendering
backend/app/instructor/{router,service,schemas}.py
backend/app/admin/{router,service,schemas}.py
backend/app/{auth,courses,enrollment,assessments,certificates,instructor,admin,core}/__init__.py
backend/tests/conftest.py                # in-memory SQLite, TestClient, user/token helpers
backend/tests/test_auth_api.py
backend/tests/test_courses_api.py
backend/tests/test_enrollment_api.py
backend/tests/test_assessments_api.py
backend/tests/test_certificates_api.py
backend/tests/test_instructor_api.py
backend/tests/test_admin_api.py
backend/README.md                        # run: uvicorn app.main:app --port 8000
frontend/package.json                    # react, react-dom, react-router-dom, @tanstack/react-query, tailwindcss, vite, vitest, lucide-react
frontend/vite.config.js                  # dev port 5173, proxy /api -> http://localhost:8000
frontend/tailwind.config.js
frontend/postcss.config.js
frontend/index.html
frontend/src/main.jsx                    # entry, QueryClientProvider, BrowserRouter
frontend/src/App.jsx                     # route table
frontend/src/index.css                   # Tailwind directives, tokens
frontend/src/api/client.js               # fetch wrapper, token, error parsing
frontend/src/api/endpoints.js            # one function per endpoint
frontend/src/auth/AuthContext.jsx
frontend/src/auth/RequireRole.jsx
frontend/src/components/ui/*.jsx         # Button, Card, Input, Badge, Spinner, EmptyState, ErrorState, ConfirmDialog, ProgressBar
frontend/src/components/Layout.jsx       # role-aware nav shell
frontend/src/pages/Login.jsx
frontend/src/pages/Register.jsx
frontend/src/pages/learner/{Catalog,CourseDetail,MyCourses,LessonView,Quiz,Certificates}.jsx
frontend/src/pages/instructor/{InstructorCourses,CourseEditor,AssessmentEditor,Roster}.jsx
frontend/src/pages/admin/{AdminDashboard,AdminUsers,AdminCourses}.jsx
frontend/tests/*.test.jsx                # vitest + testing-library
frontend/README.md                       # run: npm install && npm run dev
.gitignore
```

## Data
```
users: id INTEGER PK, email TEXT UNIQUE, full_name TEXT, password_hash TEXT, role TEXT (learner|instructor|admin), is_active BOOLEAN, created_at DATETIME
courses: id INTEGER PK, title TEXT, description TEXT, instructor_id INTEGER FK users.id, is_published BOOLEAN, created_at DATETIME, updated_at DATETIME
lessons: id INTEGER PK, course_id INTEGER FK, title TEXT, content TEXT, external_url TEXT NULL, position INTEGER
enrollments: id INTEGER PK, user_id INTEGER FK, course_id INTEGER FK, enrolled_at DATETIME, UNIQUE(user_id, course_id)
lesson_progress: id INTEGER PK, enrollment_id INTEGER FK, lesson_id INTEGER FK, completed_at DATETIME, UNIQUE(enrollment_id, lesson_id)
assessments: id INTEGER PK, course_id INTEGER FK UNIQUE, title TEXT, pass_mark INTEGER (default 70)
questions: id INTEGER PK, assessment_id INTEGER FK, text TEXT, position INTEGER
options: id INTEGER PK, question_id INTEGER FK, text TEXT, is_correct BOOLEAN
attempts: id INTEGER PK, enrollment_id INTEGER FK, score INTEGER (percent), passed BOOLEAN, answers_json TEXT, created_at DATETIME
certificates: id INTEGER PK, enrollment_id INTEGER FK UNIQUE, certificate_code TEXT UNIQUE, issued_at DATETIME
```
Deleting a course cascades lessons, assessment, enrollments, progress and attempts. Certificates must survive: certificates also store `learner_name TEXT, course_title TEXT, user_id INTEGER`, and `enrollment_id` is nullable (set NULL on delete).

## API
All paths under `/api`. JSON snake_case. Auth = `Authorization: Bearer <token>`.
```
POST /auth/register            body {email, password, full_name, role} -> 201 {id, email, full_name, role}
POST /auth/login               body {email, password} -> 200 {access_token, token_type, user:{id,email,full_name,role}}
GET  /auth/me                  -> 200 {id, email, full_name, role}

GET  /courses?q=               (learner+) -> 200 [{id,title,description,instructor_name,lesson_count,has_assessment}]  published only
GET  /courses/{id}             -> 200 {id,title,description,instructor_name,is_published,lessons:[{id,title,position}],assessment:{id,title,pass_mark,question_count}|null,is_enrolled}
GET  /instructor/courses       (instructor) -> 200 [{id,title,description,is_published,lesson_count,enrollment_count}]
POST /instructor/courses       body {title,description} -> 201 course
PUT  /instructor/courses/{id}  body {title,description} -> 200 course
DELETE /instructor/courses/{id} -> 204
POST /instructor/courses/{id}/publish    body {is_published: bool} -> 200 course
GET  /instructor/courses/{id}  -> 200 course with full lessons [{id,title,content,external_url,position}]
POST /instructor/courses/{id}/lessons    body {title,content,external_url?} -> 201 lesson
PUT  /instructor/lessons/{lesson_id}     body {title,content,external_url?} -> 200 lesson
DELETE /instructor/lessons/{lesson_id}   -> 204
PUT  /instructor/courses/{id}/lessons/order  body {lesson_ids:[int]} -> 200 [lesson]
GET  /instructor/courses/{id}/assessment -> 200 {id,title,pass_mark,questions:[{id,text,options:[{id,text,is_correct}]}]} | 404
PUT  /instructor/courses/{id}/assessment body {title,pass_mark,questions:[{text,options:[{text,is_correct}]}]} -> 200 assessment
GET  /instructor/courses/{id}/roster     -> 200 [{user_id,full_name,email,percent_complete,best_score|null,certificate_issued,enrolled_at}]

POST   /enrollments            body {course_id} -> 201 {id,course_id,enrolled_at}
DELETE /enrollments/{course_id} -> 204
GET    /enrollments/me         -> 200 [{course_id,title,percent_complete,completed_lessons,total_lessons,assessment_status(none|not_taken|failed|passed),certificate_id|null}]
GET    /learn/courses/{id}     (enrolled) -> 200 {id,title,description,lessons:[{id,title,content,external_url,position,completed}],percent_complete,assessment_status}
POST   /lessons/{lesson_id}/complete -> 200 {percent_complete,completed_lessons,total_lessons,certificate_id|null}

GET  /courses/{id}/quiz        (enrolled) -> 200 {id,title,pass_mark,questions:[{id,text,options:[{id,text}]}]}
POST /courses/{id}/attempts    body {answers:{"<question_id>":<option_id>}} -> 201 {id,score,passed,pass_mark,certificate_id|null,created_at}
GET  /courses/{id}/attempts/summary -> 200 {best_score|null,latest_score|null,attempt_count,passed}

GET  /certificates/me          -> 200 [{id,certificate_code,course_title,issued_at}]
GET  /certificates/{id}/pdf    -> 200 application/pdf (owner or admin)

GET   /admin/users?q=&role=    (admin) -> 200 [{id,email,full_name,role,is_active,created_at}]
POST  /admin/users             body {email,password,full_name,role} -> 201 user
PATCH /admin/users/{id}        body {full_name?,role?,is_active?} -> 200 user
GET   /admin/courses           -> 200 [{id,title,instructor_name,is_published,enrollment_count}]
PATCH /admin/courses/{id}      body {title?,description?,is_published?} -> 200 course
DELETE /admin/courses/{id}     -> 204
GET   /admin/totals            -> 200 {users_by_role:{learner,instructor,admin},courses,enrollments,certificates}
```

## Conventions
- JSON fields snake_case; datetimes ISO 8601 UTC; ids are integers.
- Errors: `{detail: string}` (validation errors also a string message); 401 no/invalid token, 403 wrong role or not owner, 404 missing, 409 duplicates, 422 invalid input.
- Backend runs on port 8000; frontend on 5173 with Vite proxy `/api` → `http://localhost:8000` (the backend mounts routers with prefix `/api`).
- Token in localStorage key `meridian_token`.
- Frontend uses Tailwind utility classes only; shared pieces live in `components/ui`.
- Each story adds its own backend feature folder, its test file and its frontend pages; shared files (`models.py`, `main.py`, `App.jsx`, `endpoints.js`) are edited, never duplicated.
