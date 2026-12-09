# Units of Work

## Unit 1: backend (Backend API)
- **Type**: Service (FastAPI, independently run)
- **Responsibilities**: auth and RBAC, users, courses, lessons, enrollment, progress, assessments and grading, certificate issuance and PDF, admin management and totals, persistence.
- **Modules**: auth, users, courses, lessons, enrollment, progress, assessments, certificates, admin.
- **Stories**: US-01..US-11 (API side).

## Unit 2: frontend (Frontend Web App)
- **Type**: Service (React single-page app)
- **Responsibilities**: sign-in/registration, role-based navigation, learner catalog, course detail, My courses, lesson player, quiz, certificates; instructor authoring and roster; admin console. All loading/empty/error states designed.
- **Stories**: US-01..US-11 (UI side).

## Code Organization (greenfield)
```
code/
  backend/    # FastAPI app, tests, requirements.txt
  frontend/   # React app, dev proxy to backend, package.json
  README.md
```
Frontend's dev server proxies `/api` to the backend's default port so both run locally without manual wiring.

## Build Order
1. backend  2. frontend (reads backend's real routes before coding calls)
