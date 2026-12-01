# Components: food-rescue-platform

Style: modular monolith. Backend (FastAPI) is layered per module: router -> service -> repository -> models. Frontend is React + TypeScript, React Router, TanStack Query, pages per role.

## Backend components
| Component | Purpose | Responsibilities | Interface (REST prefix) |
|---|---|---|---|
| auth-users | Identity and access | Register, login (JWT), password hashing, role checks, admin approval and deactivation | /auth, /users/me |
| listings | Surplus inventory | CRUD for listings, remaining quantity, browse and filter, expiring-soon flag, withdraw | /listings |
| requests | Donation requests | NGO request, donor approve/decline, quantity reservation (row locks), pickup schedule, delivery mode (self-pickup or volunteer) | /requests |
| deliveries | Delivery tasks | Open task creation, volunteer claim (first wins), Picked Up / Delivered, NGO receipt confirmation | /deliveries |
| expiry-job | Time-based cleanup | APScheduler job: expire listings, close pending requests, release reserved quantity, open-task cleanup | internal only |
| history-notifications | Records and alerts | Role-scoped history with filters, in-app notifications (polled), unread counts | /history, /notifications |
| admin | Oversight | Dashboard totals, user management, platform-wide lists | /admin |
| core (shared) | Cross-cutting | Config, DB session and transactions, security dependencies, error handling, UTC time, Alembic migrations | - |

## Frontend components
| Component | Responsibilities |
|---|---|
| app-shell | Routing, role-based route guards, layout, navigation, notification bell (polls every 30-60 s) |
| api-client | Typed fetch wrapper, JWT handling, TanStack Query hooks per module |
| auth-pages | Login, register (role select), pending-approval notice |
| donor-pages | My listings, create/edit listing, incoming requests, approve/schedule, history |
| ngo-pages | Browse listings, request form, my requests, confirm receipt, history |
| volunteer-pages | Open tasks, my deliveries, status updates, history |
| admin-pages | Dashboard, user management, all listings/requests/deliveries, reports |
| ui-kit | Shared design system: buttons, cards, badges, tables, forms, empty/loading/error states |

## Story coverage
Every story US-1 to US-13 maps to one or more components above; the edge cases in US-13 are handled by requests (locks), deliveries (first-claim) and expiry-job.
