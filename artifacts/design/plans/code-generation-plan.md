# Code Generation Plan: marketplace-platform (single unit)

Source of truth for Code Generation. Inputs: approved specs, stories, unit-of-work, app-architecture, functional-design (domain-entities, business-logic-model, business-rules, frontend-components). Greenfield, code under `code/`. No Figma links exist, so UI follows the Enterprise UI Baseline (Tailwind, indigo accent).

## Unit context
- Stories: US-1 to US-15 (all). Dependencies: none (single unit). Contract between halves: frontend calls literal `/api/...` paths; Vite dev server proxies `/api` to `http://localhost:8000`.
- Backend: FastAPI + SQLAlchemy 2 + SQLite (file `marketplace.db`, overridable via `DATABASE_URL`), JWT (python-jose), bcrypt (passlib), pytest. Admin seeded from env.
- Frontend: React 18 + React Router 6 + Tailwind CSS + Vite (port 5173), vitest.
- Extra route added by design need: `GET /api/admin/overview` (all payments for Admin) alongside list endpoints in `admin` router.

## Steps
- [ ] **Step 1 - Foundation (backend)**: requirements, config, database, security, errors, seed, SQLAlchemy models, Pydantic schemas, access helper, test fixtures.
- [ ] **Step 2 - Business logic and API (backend)**: services, routers, app wiring, and pytest suites covering every module.
- [ ] **Step 3 - Frontend**: Vite/Tailwind setup, API client, auth context, UI kit, layout, all role pages, contract detail tabs, a vitest unit test.
- [ ] **Step 4 - Documentation**: README, .gitignore, .env.example, unit summary doc.

## File to User Story Map

### Backend foundation and config
| File path | User stories |
|-----------|--------------|
| code/backend/requirements.txt | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-3: Create and publish a project with requirements (FR-2); US-4: Browse published projects (FR-2, FR-10); US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4); US-7: View my contracts (FR-4); US-8: Complete or cancel a contract (FR-4); US-9: Define milestones (FR-5); US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8); US-14: See a role-specific dashboard (FR-10); US-15: Manage users and oversee platform (FR-9) |
| code/backend/pytest.ini | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/backend/.env.example | US-2: Log in and view my profile (FR-1); US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/__init__.py | US-1: Register an account (FR-1) |
| code/backend/app/core/__init__.py | US-1: Register an account (FR-1) |
| code/backend/app/core/config.py | US-2: Log in and view my profile (FR-1); US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/core/database.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-9: Define milestones (FR-5); US-13: Record and view payments (FR-8) |
| code/backend/app/core/security.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/backend/app/core/errors.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-5: Submit and withdraw a proposal (FR-3); US-8: Complete or cancel a contract (FR-4); US-9: Define milestones (FR-5); US-13: Record and view payments (FR-8) |
| code/backend/app/core/seed.py | US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/models/__init__.py | US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-7: View my contracts (FR-4) |
| code/backend/app/models/entities.py | US-1: Register an account (FR-1); US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4); US-7: View my contracts (FR-4); US-9: Define milestones (FR-5); US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8) |
| code/backend/app/schemas/__init__.py | US-1: Register an account (FR-1) |
| code/backend/app/schemas/api.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4); US-7: View my contracts (FR-4); US-9: Define milestones (FR-5); US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8); US-14: See a role-specific dashboard (FR-10); US-15: Manage users and oversee platform (FR-9) |
| code/backend/tests/__init__.py | US-1: Register an account (FR-1) |
| code/backend/tests/conftest.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |

### Backend services
| File path | User stories |
|-----------|--------------|
| code/backend/app/services/__init__.py | US-3: Create and publish a project with requirements (FR-2) |
| code/backend/app/services/access.py | US-7: View my contracts (FR-4); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8) |
| code/backend/app/services/auth_service.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/backend/app/services/admin_service.py | US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/services/project_service.py | US-3: Create and publish a project with requirements (FR-2); US-4: Browse published projects (FR-2, FR-10) |
| code/backend/app/services/proposal_service.py | US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4) |
| code/backend/app/services/contract_service.py | US-7: View my contracts (FR-4); US-8: Complete or cancel a contract (FR-4) |
| code/backend/app/services/milestone_service.py | US-9: Define milestones (FR-5) |
| code/backend/app/services/deliverable_service.py | US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6) |
| code/backend/app/services/message_service.py | US-12: Exchange messages on a contract (FR-7) |
| code/backend/app/services/payment_service.py | US-13: Record and view payments (FR-8) |
| code/backend/app/services/dashboard_service.py | US-14: See a role-specific dashboard (FR-10) |

### Backend API and wiring
| File path | User stories |
|-----------|--------------|
| code/backend/app/routers/__init__.py | US-2: Log in and view my profile (FR-1) |
| code/backend/app/routers/deps.py | US-2: Log in and view my profile (FR-1); US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/routers/auth.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/backend/app/routers/admin.py | US-15: Manage users and oversee platform (FR-9) |
| code/backend/app/routers/projects.py | US-3: Create and publish a project with requirements (FR-2); US-4: Browse published projects (FR-2, FR-10) |
| code/backend/app/routers/proposals.py | US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4) |
| code/backend/app/routers/contracts.py | US-7: View my contracts (FR-4); US-8: Complete or cancel a contract (FR-4) |
| code/backend/app/routers/milestones.py | US-9: Define milestones (FR-5) |
| code/backend/app/routers/deliverables.py | US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6) |
| code/backend/app/routers/messages.py | US-12: Exchange messages on a contract (FR-7) |
| code/backend/app/routers/payments.py | US-13: Record and view payments (FR-8) |
| code/backend/app/routers/dashboard.py | US-14: See a role-specific dashboard (FR-10) |
| code/backend/app/main.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-7: View my contracts (FR-4); US-9: Define milestones (FR-5); US-10: Submit a deliverable (FR-6); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8); US-14: See a role-specific dashboard (FR-10); US-15: Manage users and oversee platform (FR-9) |

### Backend tests
| File path | User stories |
|-----------|--------------|
| code/backend/tests/test_auth_admin.py | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-15: Manage users and oversee platform (FR-9) |
| code/backend/tests/test_projects_proposals.py | US-3: Create and publish a project with requirements (FR-2); US-4: Browse published projects (FR-2, FR-10); US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4) |
| code/backend/tests/test_contracts_milestones.py | US-7: View my contracts (FR-4); US-8: Complete or cancel a contract (FR-4); US-9: Define milestones (FR-5) |
| code/backend/tests/test_deliverables_payments.py | US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6); US-13: Record and view payments (FR-8) |
| code/backend/tests/test_messages_dashboard.py | US-12: Exchange messages on a contract (FR-7); US-14: See a role-specific dashboard (FR-10) |

### Frontend config and shell
| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-14: See a role-specific dashboard (FR-10) |
| code/frontend/vite.config.js | US-2: Log in and view my profile (FR-1) |
| code/frontend/tailwind.config.js | US-14: See a role-specific dashboard (FR-10) |
| code/frontend/postcss.config.js | US-14: See a role-specific dashboard (FR-10) |
| code/frontend/index.html | US-2: Log in and view my profile (FR-1) |
| code/frontend/src/index.css | US-14: See a role-specific dashboard (FR-10) |
| code/frontend/src/main.jsx | US-2: Log in and view my profile (FR-1) |
| code/frontend/src/App.jsx | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-14: See a role-specific dashboard (FR-10) |
| code/frontend/src/api/client.js | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1); US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-7: View my contracts (FR-4); US-9: Define milestones (FR-5); US-12: Exchange messages on a contract (FR-7); US-13: Record and view payments (FR-8) |
| code/frontend/src/api/client.test.js | US-2: Log in and view my profile (FR-1) |
| code/frontend/src/hooks/useResource.js | US-4: Browse published projects (FR-2, FR-10); US-7: View my contracts (FR-4); US-14: See a role-specific dashboard (FR-10) |
| code/frontend/src/context/AuthContext.jsx | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/frontend/src/components/ui/index.jsx | US-3: Create and publish a project with requirements (FR-2); US-4: Browse published projects (FR-2, FR-10); US-14: See a role-specific dashboard (FR-10) |
| code/frontend/src/components/AppLayout.jsx | US-14: See a role-specific dashboard (FR-10); US-15: Manage users and oversee platform (FR-9) |
| code/frontend/src/components/ProtectedRoute.jsx | US-2: Log in and view my profile (FR-1) |

### Frontend pages and contract tabs
| File path | User stories |
|-----------|--------------|
| code/frontend/src/pages/Login.jsx | US-2: Log in and view my profile (FR-1) |
| code/frontend/src/pages/Register.jsx | US-1: Register an account (FR-1) |
| code/frontend/src/pages/Dashboard.jsx | US-14: See a role-specific dashboard (FR-10) |
| code/frontend/src/pages/Projects.jsx | US-3: Create and publish a project with requirements (FR-2) |
| code/frontend/src/pages/ProjectForm.jsx | US-3: Create and publish a project with requirements (FR-2) |
| code/frontend/src/pages/ProjectDetail.jsx | US-3: Create and publish a project with requirements (FR-2); US-5: Submit and withdraw a proposal (FR-3); US-6: Review and accept a proposal (FR-3, FR-4) |
| code/frontend/src/pages/Browse.jsx | US-4: Browse published projects (FR-2, FR-10) |
| code/frontend/src/pages/Proposals.jsx | US-5: Submit and withdraw a proposal (FR-3) |
| code/frontend/src/pages/Contracts.jsx | US-7: View my contracts (FR-4) |
| code/frontend/src/pages/ContractDetail.jsx | US-7: View my contracts (FR-4); US-8: Complete or cancel a contract (FR-4) |
| code/frontend/src/pages/AdminUsers.jsx | US-15: Manage users and oversee platform (FR-9) |
| code/frontend/src/pages/AdminOverview.jsx | US-15: Manage users and oversee platform (FR-9) |
| code/frontend/src/components/contract/MilestonesTab.jsx | US-9: Define milestones (FR-5) |
| code/frontend/src/components/contract/DeliverablesTab.jsx | US-10: Submit a deliverable (FR-6); US-11: Accept or reject a deliverable (FR-6) |
| code/frontend/src/components/contract/MessagesTab.jsx | US-12: Exchange messages on a contract (FR-7) |
| code/frontend/src/components/contract/PaymentsTab.jsx | US-13: Record and view payments (FR-8) |

### Documentation
| File path | User stories |
|-----------|--------------|
| code/README.md | US-1: Register an account (FR-1); US-2: Log in and view my profile (FR-1) |
| code/.gitignore | US-1: Register an account (FR-1) |

---

## Progress (Code Generation complete)
- [x] Step 1 - Foundation (backend)
- [x] Step 2 - Business logic and API (backend)
- [x] Step 3 - Frontend
- [x] Step 4 - Documentation

All files in the File to User Story Map above were created, plus `code/backend/tests/conftest.py` setup and `build/marketplace-platform/docs/code-summary.md`.
