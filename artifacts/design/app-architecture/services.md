# Services — crm-app

Each backend module has one service module (plain functions taking `db` and `user`) called by its router. No repository layer; services query SQLAlchemy models directly.

| Service | Responsibility | Orchestrates / calls |
|---|---|---|
| auth_users | Authentication, user lifecycle | core security |
| customers | Customer CRUD with ownership scoping | core.scope_query |
| leads | Lead CRUD, conversion | customers (creates Customer), pipeline (initial stage) |
| pipeline | Stages, board, moves | writes StageHistory on each move; reads leads |
| reminders | Reminder lifecycle; due/overdue computed at query time | none |
| interactions | Interaction logging and timelines | verifies ownership of linked customer/lead |
| reports | Aggregations and CSV | queries leads, interactions, reminders, stage history |
| dashboard | Aggregates | pipeline, reminders, interactions, reports |

## Orchestration patterns
- **Authorization**: router depends on `get_current_user`; admin-only routes on `require_admin`; services apply `scope_query` so executives only see owned rows. Accessing another's record returns 404.
- **Stage history**: `pipeline.move_lead` updates `lead.stage_id` and inserts a `stage_history` row in one transaction. `leads.create_lead` also writes the initial history row via the pipeline service.
- **Lead conversion**: one transaction creating the customer (copying contact fields, same owner), linking `lead.customer_id`, and setting lead status to converted.
- **Notifications**: no scheduler. Due/overdue are computed from `due_at` and `status`; the frontend polls `/api/notifications/count`.
- **Errors**: services raise HTTP exceptions (400/403/404/409); response body `{detail}`.
