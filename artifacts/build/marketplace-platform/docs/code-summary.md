# Code Summary: marketplace-platform

Greenfield single unit under `code/`.

## Backend (`code/backend`)
- `app/core`: config, database, security (JWT, bcrypt), errors (`{detail, code}` envelope), admin seed
- `app/models/entities.py`: User, Project, ProjectRequirement, Proposal, Contract, Milestone, Deliverable, Message, Payment
- `app/schemas/api.py`: Pydantic request/response models, money validated to 2 decimals
- `app/services`: business rules (atomic proposal acceptance, contract complete/cancel, milestone budget, deliverable review, payment limits, messages, dashboards, admin); `access.py` is the shared contract-party check (non-parties get 404)
- `app/routers`: REST routes under `/api`, including `GET /api/admin/overview` (added for Admin payment visibility)
- `tests/`: pytest suites for every module

## Frontend (`code/frontend`)
- Vite dev server proxies `/api` to port 8000; Tailwind with an indigo brand scale
- `api/client.js` (fetch wrapper, token, error envelope), `AuthContext`, `useResource`
- `components/ui`: Button, Card, StatusBadge, EmptyState, ErrorBanner, Modal, Stat, Loading
- Pages per role plus contract detail tabs (Milestones, Deliverables, Messages, Payments)

## Not executed in this phase
Install, compile, test and boot checks are in the Build and Test instructions and run in Verify. No rendered-screenshot self-check was possible in this session, so the UI baseline is unverified visually.
