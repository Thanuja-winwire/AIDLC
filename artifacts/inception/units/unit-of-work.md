# Units of Work

## Unit 1: marketplace-platform (single unit)
A monolith with a React frontend and a FastAPI backend, developed and deployed together.

### Logical modules
| Module | Responsibility |
|---|---|
| auth | Signup, login, JWT, current user, RBAC dependencies |
| users-admin | User list, suspend/reactivate, platform overview |
| projects | Projects and requirement items, publish/close |
| proposals | Submit, withdraw, accept, reject |
| contracts | Contract lifecycle |
| milestones | Milestones and amount-sum rule |
| deliverables | Submission, accept/reject with feedback |
| messages | Per-contract message threads |
| payments | Payment records and totals |
| dashboard | Role-specific summaries |
| frontend | React SPA: pages per role, shared UI, API client |

### Code organization (greenfield)
```
code/
  backend/   app/{models,schemas,routers,services,core}, tests/, requirements.txt
  frontend/  src/{pages,components,api,hooks}, package.json
  README.md
```
Frontend dev server proxies `/api` to the backend.
