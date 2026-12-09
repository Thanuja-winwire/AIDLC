# Unit of Work Plan

Decomposition is fixed by the approved execution plan (Simple workflow): 2 units in one repository. No open questions remain; every category is answered by existing approvals.

| Category | Decision | Source |
|---|---|---|
| Story grouping | Backend owns API behavior; Frontend owns screens for the same stories | Execution plan |
| Dependencies | Frontend calls Backend over REST/JSON; Backend has no dependency on Frontend | Specs |
| Team alignment | Single team, sequential build: Backend first, then Frontend | Simple workflow |
| Technical | FastAPI backend, React frontend, separate processes | Specs |
| Business domain | One bounded context (learning portal) | Specs |
| Code organization (greenfield) | `code/backend/` and `code/frontend/` | Below |

## Steps
- [x] Define units and responsibilities in `unit-of-work.md`, including code organization
- [x] Generate dependency matrix in `unit-of-work-dependency.md`
- [x] Map all stories to units in `unit-of-work-story-map.md`
- [x] Validate boundaries and confirm every story (US-01..US-11) is assigned
