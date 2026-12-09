# Backend

FastAPI service. See the root README for setup, run and test commands.

Certificates (US-07): `app/certificates/` exposes `GET /api/certificates/me` and `GET /api/certificates/{id}/pdf`. Other features issue certificates by calling `app.certificates.service.issue_if_eligible(db, enrollment_id)` after a lesson is completed or an attempt passes. It is idempotent.
