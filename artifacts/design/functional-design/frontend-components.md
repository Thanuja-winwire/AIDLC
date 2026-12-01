# Frontend Components: marketplace-platform

Stack: React + React Router + Tailwind CSS with a small custom component kit. Vite dev server proxies `/api` to the backend.

## Styling system
- Brand accent indigo; neutral slate scale; semantic green/amber/red/blue for status.
- Type scale: page title 24/semibold, section 18/semibold, body 14, caption 12 muted.
- Cards with border + subtle shadow, generous spacing, responsive grid, visible hover/focus/disabled states.
- Primary buttons filled, secondary outlined, destructive red. Status shown with colored Badge components.
- Every list/page has designed loading (skeleton/spinner), empty (illustration-like icon + copy + action) and error (alert panel with retry) states.

## UI kit (components/ui)
Button, Input, Textarea, Select, Card, Badge, Modal, Spinner/Skeleton, EmptyState, ErrorAlert, Table, Tabs, Toast, PageHeader.

## Shell
AppLayout (sidebar by role + top bar with user menu), ProtectedRoute(role), AuthContext (token in localStorage, user, login/logout), API client (adds bearer token, normalizes `{detail, code}`, redirects on 401).

## Pages
| Route | Role | Content |
|---|---|---|
| /login, /register | public | forms with role choice on register |
| / | all | role dashboard |
| /projects | client | own projects, create button |
| /projects/new, /projects/:id/edit | client | form + requirement list editor |
| /projects/:id | client/freelancer/admin | details, requirements, proposals (client), propose form (freelancer) |
| /browse | freelancer | published projects with search |
| /proposals | freelancer | my proposals with withdraw |
| /contracts, /contracts/:id | client/freelancer/admin | tabs: Overview, Milestones, Deliverables, Messages, Payments |
| /admin/users | admin | user table with suspend/reactivate |
| /admin/overview | admin | all projects, contracts, payments |

## Contract detail behavior
- Overview: parties, amount, status, total paid vs amount progress bar; Client buttons Complete (enabled when all milestones completed) and Cancel (confirm modal).
- Milestones: list + add/edit modal (Client), remaining-allocatable hint.
- Deliverables: per milestone history; Freelancer submit form; Client accept / reject-with-feedback.
- Messages: chronological thread, composer (not for Admin).
- Payments: table + record form (Client/Admin) with remaining-per-milestone hint; Freelancer read-only.

## State and API
Hooks per resource (useProjects, useContract, ...) with loading/error/data and refetch after mutations. All calls go to `/api/...` literal paths matching backend routers.
