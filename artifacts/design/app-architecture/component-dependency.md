# Component Dependencies

## Matrix (row depends on column)
| | core | auth | users | slots | vehicles | reserv. | records | tariffs | payments | violations | audit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| auth | X | | X | | | | | | | | |
| users | X | X | | | | | | | | | X |
| areas | X | X | | | | | | | | | X |
| slots | X | X | | | | | | | | | X |
| vehicles | X | X | | | | | | | | | |
| reservations | X | X | | X | X | | | | | | X |
| parking_records | X | X | | X | X | X | | X | X | | X |
| tariffs | X | X | | | | | | | | | X |
| payments | X | X | | | | | X | | | | X |
| violations | X | X | | | X | | X | | | | X |
| reports | X | X | | X | | X | X | | X | X | |

No cycles: records depends on payments only via a balance query interface (payments reads records; records calls PaymentService.balance_for).

## Communication
- Frontend -> backend: REST/JSON over HTTPS, JWT bearer header.
- Backend internal: direct in-process service calls sharing one DB session/transaction.
- Backend -> DB: SQLAlchemy ORM (SQLite dev, PostgreSQL prod).

## Data flow: vehicle exit
```
Attendant UI -> POST /api/records/{id}/exit -> ExitService
  -> FeeService.calculate_fee -> PaymentService.balance_for
  -> close record, slot -> available, AuditService.log
  -> ExitSummary -> UI
```
