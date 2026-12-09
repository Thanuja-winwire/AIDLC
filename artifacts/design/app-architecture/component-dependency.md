# Component Dependencies — Meridian Learning Portal

## Backend dependency matrix (row depends on column)
| | core | models | auth | courses | enrollment | assessments | certificates |
|---|---|---|---|---|---|---|---|
| auth | X | X | | | | | |
| courses | X | X | | | | | |
| enrollment | X | X | | | | | X |
| assessments | X | X | | X (ownership) | | | X |
| certificates | X | X | | | | | |
| instructor | X | X | | X (ownership) | X | X | |
| admin | X | X | | | | | |

No cycles: certificates is a leaf; enrollment and assessments depend on it, never the reverse.

## Frontend
pages → ui, layout, auth → api → backend REST (`/api`). Pages never call fetch directly; they use React Query hooks over the api module.

## Communication
- Frontend to backend: HTTPS/JSON, `Authorization: Bearer <jwt>`. In dev, the Vite server proxies `/api` to `http://localhost:8000`.
- Certificate PDF: `GET /api/certificates/{id}/pdf` returns `application/pdf`; the frontend fetches it as a blob with the auth header.

## Data flow: complete a lesson
```
LessonView -> api.completeLesson -> POST /api/lessons/{id}/complete
 -> enrollment.router -> enrollment.service.complete_lesson
 -> certificates.service.evaluate_and_issue -> DB
 <- {progress, certificate|null} -> React Query invalidates my-courses, course, certificates
```
