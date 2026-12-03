# Frontend Components - React SPA

## Styling approach
Hand-written design system in `styles.css` using CSS variables: indigo primary, neutral gray scale, semantic success/warning/danger/info colors, type scale (12/14/16/20/28), 8px spacing grid, cards with soft shadow, filled primary and outlined secondary buttons, visible hover/focus/disabled states, responsive layout with a sidebar that collapses on narrow screens. Inline SVG icons for nav and actions. Spinner for loading, designed empty states, bordered error banner.

## Hierarchy
```
App (Router, AuthProvider)
 +-- Login, Register
 +-- RoleGuard
      +-- Layout (sidebar by role, top bar with user and logout)
           +-- admin: Overview, Users, Catalog, Slots
           +-- staff: Orders, OrderDetail, Customers, Feedback
           +-- delivery_partner: Tasks
           +-- customer: MyOrders, NewOrder, OrderTracking, Profile, Feedback
```

## Shared components (`components/ui.jsx`)
Button(variant, loading, disabled), Card, Badge(tone), Spinner, EmptyState(title, text, action), ErrorBanner(message), Table(columns, rows), Field(label, error, input), ConfirmDialog.

## Pages
| Page | State | API |
|---|---|---|
| Login | form, error, loading | POST /auth/login |
| Register | form, errors | POST /auth/register, then login |
| admin/Overview | stats, loading | GET /reports/overview |
| admin/Users | list, form | GET/POST/PATCH /users |
| admin/Catalog | list, form | GET/POST/PATCH /services |
| admin/Slots | list, form | GET/POST/PATCH /slots |
| staff/Customers | list, search, form | GET/POST/PATCH /customers |
| staff/Orders | list, status filter, create form | GET/POST /orders, GET /customers |
| staff/OrderDetail | order, forms | GET /orders/{id}, POST status, PATCH schedule, POST payments, POST /tasks/{id}/assign, GET /users?role=delivery_partner |
| delivery/Tasks | list | GET /tasks?mine=true, PATCH /tasks/{id} |
| customer/NewOrder | rows, dates, slots, total | GET /services, GET /slots, POST /orders |
| customer/MyOrders | list | GET /orders |
| customer/OrderTracking | order, status timeline | GET /orders/{id}, POST cancel |
| customer/Profile | form | GET/PATCH /customers/me |
| Feedback | form or list by role | POST/GET /feedback |

## Validation
As per business-rules FR-U3 to FR-U7; inline field errors under each Field, submit disabled while loading.

## Tests
Vitest + Testing Library: login redirect by role, route guard redirect, new order total calculation, status control shows only next status.
