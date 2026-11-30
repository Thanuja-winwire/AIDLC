# Frontend Components: warranty-service-platform

React + React Router + React Query + auth context. Styling: **Tailwind CSS with a small custom component set** (Button, Card, Badge, Input, Select, Modal, Table, Spinner/Skeleton, EmptyState, ErrorBanner, Toast), plus an icon set (lucide-react). Deliberate type scale, one brand accent, neutral scale, semantic colors for success/warning/error/info, designed empty/loading/error states.

## Routes and Pages
| Route | Page | Roles |
|---|---|---|
| /login, /register | LoginPage, RegisterPage | public |
| / | DashboardPage (role-specific summary) | any |
| /products | ProductListPage | Customer, Admin |
| /products/new | ProductFormPage | Customer |
| /products/:id | ProductDetailPage (warranty badge, requests, history tab) | owner, Admin |
| /requests | RequestListPage (filters for Admin) | any |
| /requests/new?productId= | NewRequestPage | Customer |
| /requests/:id | RequestDetailPage (status timeline, actions, parts, notes) | with access |
| /schedule | TechnicianSchedulePage (assigned, ordered by date) | Technician |
| /admin/users | UserManagementPage | Admin |

## Component Hierarchy
- AppShell (sidebar/top nav by role, user menu) > Outlet
- ProtectedRoute(roles)
- Shared: StatusBadge, WarrantyBadge, PriorityBadge, StatusTimeline, DataTable, FilterBar, ConfirmDialog
- Products: ProductCard, ProductForm, WarrantyEditModal (Admin)
- Requests: RequestForm, RequestTable, RequestActions (buttons by role/status), AssignTechnicianModal, ScheduleModal, CompleteModal
- Parts and notes: PartsTable, AddPartForm, NotesList, AddNoteForm
- History: HistoryTimeline
- Admin: UserTable, CreateTechnicianModal, RoleSelect

## State and Props
- Auth context: user, token (stored in memory plus localStorage), login/logout/register. 401 response clears session and redirects to /login.
- Server state via React Query hooks (useProducts, useRequests(filter), useRequest(id), useParts, useHistory, useUsers); mutations invalidate related queries.
- Local state: modal open flags, form values, filter values (kept in URL query string).
- RequestActions props: `request`, `user`. Shows only valid actions: Admin: Assign/Reassign, Schedule/Reschedule, Complete (if In Progress), Cancel; Technician: Start, Complete; Customer: Cancel.
- PartsTable/AddPartForm are read-only when request is final.

## Forms and Validation (client mirrors server)
- Register: name required, valid email, password 8+.
- Product: name, model, serial required; purchase date not future; warranty months integer 0-120.
- Request: description 10-2000 chars; priority select. Product warranty status shown before submitting; no block for existing open requests.
- Schedule: date/time must be in the future; technician must be assigned.
- Part: name required, quantity integer >= 1, cost >= 0.
- Server fieldErrors map onto the matching inputs; other errors appear in ErrorBanner/Toast.

## API Integration
| Component | Endpoints |
|---|---|
| Login/Register | POST /api/auth/login, /register; GET /api/auth/me |
| Product pages | GET/POST /api/products; GET/PUT/DELETE /api/products/{id}; PUT /api/products/{id}/warranty |
| Request pages | POST/GET /api/service-requests; GET /api/service-requests/{id}; POST .../assign, schedule, start, complete, cancel |
| Parts, notes | GET/POST /api/service-requests/{id}/parts; DELETE .../parts/{partId}; GET/POST .../notes |
| History | GET /api/products/{id}/history; GET /api/history/me |
| Admin | GET/POST /api/users; PUT /api/users/{id}/role; GET /api/users/technicians |

Dev wiring: Vite dev server proxies /api to the backend port 8080.

## UX States
- Loading: skeletons for tables/cards, spinner on buttons during mutations.
- Empty: illustrated empty state with copy and primary action (e.g. "No products yet - register your first product").
- Error: ErrorBanner with retry; 403/404 get dedicated pages.
- Responsive: sidebar collapses to top menu below 768px; tables become stacked cards on small screens.
- Visual hierarchy: filled primary buttons, outlined secondary, red destructive; status colors consistent across badges and timeline.
