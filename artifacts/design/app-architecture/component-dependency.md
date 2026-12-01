# Component Dependencies

## Dependency matrix (row depends on column)
| | auth | listings | requests | deliveries | expiry | hist-notif | admin | core |
|---|---|---|---|---|---|---|---|---|
| auth-users | - | | | | | X | | X |
| listings | X | - | | | | | | X |
| requests | X | X | - | X | | X | | X |
| deliveries | X | | X | - | | X | | X |
| expiry-job | | X | X | X | - | X | | X |
| history-notifications | X | | | | | - | | X |
| admin | X | | | | | X | - | X |

Cycle note: requests and deliveries reference each other. To avoid a circular import, requests calls DeliveryService.open_task, and deliveries updates request status through a small RequestStatusPort interface injected at startup.

## Communication patterns
- Frontend to backend: REST JSON over HTTPS, Bearer JWT, OpenAPI documented.
- Between modules: direct in-process service calls (no messaging), one shared DB transaction.
- Notifications: pull (frontend polls /notifications every 30-60 s).
- Expiry job: in-process APScheduler calling ExpiryService.
- Backend to database: SQLAlchemy with Alembic migrations on PostgreSQL.

## Data flow
```
+---------+  REST/JWT  +-----------+  service calls  +-----------+  SQL  +------------+
| React   | ---------> |  Routers  | --------------> | Services  | ----> | PostgreSQL |
| client  | <--------- | (per mod) | <-------------- | + Repos   | <---- |            |
+---------+  polling   +-----------+                 +-----------+       +------------+
                                                          ^
                                                          | schedule
                                                    +-----------+
                                                    | APScheduler|
                                                    +-----------+
```

Primary flow: Donor creates listing -> NGO requests -> Donor approves (lock, reserve, schedule) -> task opens -> Volunteer claims (lock) -> Picked Up -> Delivered -> NGO confirms receipt -> history.
