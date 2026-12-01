# Frontend Components: food-rescue-platform

Stack: React + TypeScript, React Router, TanStack Query. Styling: **Tailwind CSS with a small custom component kit** (Button, Card, Badge, Input, Select, Modal, Table, Toast, Skeleton, EmptyState, Spinner). Icons via lucide-react. One brand accent colour, a neutral grey scale, and semantic success/warning/error/info colours. Every screen has designed loading (skeleton), empty and error states, and is responsive.

## API client
Base URL `/api`, proxied in development to the backend. Paths used must match backend routers exactly: `/auth`, `/listings`, `/requests`, `/deliveries`, `/history`, `/notifications`, `/admin`. A fetch wrapper attaches the JWT and maps the error shape from business-rules.md.

## App shell
- `AppShell`: sidebar by role, top bar with notification bell (polls `GET /notifications` every 30 s, unread badge) and user menu.
- `ProtectedRoute(role)`: redirects unauthenticated users to /login and wrong-role users to their home.
- Auth state: `AuthContext` { user, token, login, logout }.

## Pages by role
### Auth
| Page | Content | Endpoints |
|---|---|---|
| Login | email, password, error banner | POST /auth/login |
| Register | role selector, org details; message that Donor and NGO need approval | POST /auth/register |

### Donor
| Page | State and interactions | Endpoints |
|---|---|---|
| MyListings | table/cards with status and expiring-soon badge, filters, withdraw | GET /listings/mine, POST /listings/{id}/withdraw |
| ListingForm (create/edit) | all listing fields; validation per BR-6 to BR-8 | POST /listings, PUT /listings/{id} |
| ListingRequests | requests per listing; approve modal with pickup-time picker limited to window; decline modal | GET /listings/{id}/requests, POST /requests/{id}/approve, POST /requests/{id}/decline |
| HandoverConfirm | confirm self-pickup handover | POST /requests/{id}/confirm |
| History | filters date, status, category | GET /history |

### NGO
| Page | State and interactions | Endpoints |
|---|---|---|
| BrowseListings | filter bar (category, expiry), cards with remaining quantity and badges | GET /listings |
| ListingDetail | request form: quantity (max remaining), fulfilment choice, drop-off address | POST /requests |
| MyRequests | status chips, cancel, confirm receipt when delivered | GET /requests/mine, POST /requests/{id}/cancel, POST /requests/{id}/confirm |
| History | as above | GET /history |

### Volunteer
| Page | State and interactions | Endpoints |
|---|---|---|
| TaskBoard | open tasks with addresses, pickup time, food details; Claim button; "already claimed" toast on 409 | GET /deliveries/open, POST /deliveries/{id}/claim |
| MyDeliveries | stepper Claimed, Picked Up, Delivered; release | GET /deliveries/mine, POST /deliveries/{id}/release, /pickup, /deliver |
| History | own deliveries | GET /history |

### Admin
| Page | State and interactions | Endpoints |
|---|---|---|
| Dashboard | stat cards: donations, quantity, active listings, open deliveries | GET /admin/dashboard |
| Users | tabs Pending / All; approve, reject, deactivate with confirm modal | GET /admin/users, POST /admin/users/{id}/approve, /reject, /deactivate |
| AllHistory | all records with filters | GET /admin/history |

### Shared
- `NotificationsPage`: list, mark read, mark all read (GET /notifications, POST /notifications/{id}/read, POST /notifications/read-all).

## Form validation (client, mirrors server)
Required fields; quantity > 0 and <= remaining; expiry in the future; window end after start and not after expiry; pickup time inside window; password >= 8 characters.

## Server-state handling
TanStack Query keys per resource; mutations invalidate related lists; 409 errors surface as toasts with the server message (including remaining quantity).
