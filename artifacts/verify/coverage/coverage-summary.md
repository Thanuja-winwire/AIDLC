# Coverage Summary — Version 1

Raw reports are committed by CI under `artifacts/verify/coverage/backend/` (JaCoCo) and `artifacts/verify/coverage/frontend/` (Vitest v8).

## Backend (JaCoCo)
| Metric | Covered | Missed | Coverage |
|---|---|---|---|
| Instructions | 2548 | 724 | 77.9% |
| Lines | 468 | 123 | 79.2% |

Weakest areas: `GlobalExceptionHandler` (about 26% of instructions), `ProductController` (28% — update/delete paths not exercised), `UserService` (64%), `PartUsageService` (62%), `ProductService` (59%), `PartUsageController` and `UserController` (about 50–58%).
Well covered: `WarrantyService` (100%), `ServiceHistoryService` (92%), `AuthService` (93%), `ServiceRequestService` (72%), security filter and JWT.

## Frontend (Vitest, v8, `src/**`)
| Metric | Coverage |
|---|---|
| Lines / statements | 5.03% (108 of 2143) |
| Functions | 18.51% (10 of 54) |
| Branches | 45.45% (25 of 55) |

Only `badges.jsx` (100%) and `format.js` (69%) have meaningful coverage. All pages, the API client, auth context, hooks and request components are at 0%.

## Gaps
- No frontend tests exist for pages, routing, auth, API client or request actions. This is the largest gap.
- Backend tests do not exercise product update/delete, technician creation, parts add/remove, or error-handler branches directly.
- This phase does not add tests, so these gaps are reported, not closed.
