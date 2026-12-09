# Coverage Summary — Final Verification re-run (`lms-merged`)

Figures below are carried from the first run's coverage report. I did not re-derive them from the raw files after this re-run. The test counts are unchanged, and SonarQube's coverage (89.1%) matches the earlier run.

## Backend (pytest-cov, tests excluded)
- Statements: **679 / 690 covered (98.4%)**
- Uncovered lines: `auth/service.py` 28-30, 40; `core/errors.py` 39; `assessments/schemas.py` 13, 26, 48; `instructor/schemas.py` 31; `instructor/service.py` 33; `main.py` 38.
- Files measured: assessments, auth, core, enrollment, instructor, main, models. **No `certificates` or `admin` backend modules appear in the coverage data.**

## Frontend (vitest, v8)
- Lines 83.5% (1031/1235), functions 78.6% (77/98), branches 80.8% (210/260).
- Lowest: `components/Layout.jsx` 0%, `main.jsx` 0%, `api/instructor.js` 26.7%, config files 0%, `AdminCourses.jsx` 75.6%.
- Strongest: `AuthContext.jsx`, `RequireRole.jsx`, `AdminDashboard.jsx` at 100%; `Certificates.jsx` 98.7%.

## SonarQube-reported coverage
89.1% overall.

Raw data: `coverage/backend/` and `coverage/frontend/`.
