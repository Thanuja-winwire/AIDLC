# Component Methods (signatures; business rules detailed in Functional Design)

## auth
- `register_customer(data: RegisterIn) -> UserOut`
- `login(email, password) -> TokenOut` (rate limited)
- `get_current_user(token) -> User`; `require_role(*roles)` dependency

## users
- `create_user(data: UserCreate) -> UserOut` (admin)
- `list_users(filter) -> list[UserOut]`; `update_user(id, data)`; `set_active(id, bool)`

## areas
- `create_area / update_area / delete_area / get_area / list_areas`

## slots
- `create_slot(area_id, data)`, `update_slot`, `set_status(id, status)`, `delete_slot`
- `list_availability(area_id?, vehicle_type?) -> list[SlotOut]`

## vehicles
- `register_vehicle(owner_id|None, data) -> VehicleOut`; `list_my_vehicles(user)`; `find_by_plate(plate)`; `update/delete_vehicle`

## reservations
- `create(user, slot_id, vehicle_id, start, end) -> ReservationOut`
- `cancel(user, id)`; `list_mine(user)`; `list_for_attendant(filter)`
- `expire_overdue() -> int`; `find_active_for(vehicle, now)`

## parking_records
- `record_entry(attendant, plate, slot_id, reservation_id?) -> RecordOut`
- `record_exit(attendant, record_id) -> ExitSummary (fee, paid, balance)`
- `list_active()`; `list_history(user|filter)`

## tariffs
- `upsert_tariff(vehicle_type, first_hour, additional_hour, daily_max)`; `get_tariff(type)`
- `calculate_fee(vehicle_type, entry, exit) -> Decimal`

## payments
- `record_payment(attendant, record_id, method, amount, reference) -> PaymentOut`
- `balance_for(record_id) -> Decimal`

## violations
- `create(by_user, vehicle_id, type, fine, notes, record_id?)`; `mark_paid(id)`; `waive(id, reason)` (admin); `list(filter)`; `list_mine(user)`

## reports
- `occupancy(area_id?, from, to)`; `revenue(from, to)`; `entry_exit_counts(from, to)`; `violations_summary(from, to)`; `export_csv(report, params) -> stream`

## audit
- `log(user_id, action, entity, entity_id, details)`; `list(filter)`

## Frontend
- `api.request(method, path, body)`; `useAuth() -> {user, login, logout}`; `<RequireRole roles>` guard
