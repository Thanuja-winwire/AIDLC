# Component Methods

Signatures are high-level. Detailed business rules come in Functional Design. All timestamps are UTC.

## auth-users
| Method | Input -> Output | Purpose |
|---|---|---|
| register(data) | RegisterIn -> UserOut | Create user; donors and NGOs start Pending |
| login(email, password) | Credentials -> TokenOut | Verify and issue JWT |
| get_current_user() | token -> User | Dependency for auth |
| require_role(*roles) | roles -> dependency | Role-based authorization |
| set_status(user_id, status) | id, Approved/Rejected/Deactivated -> UserOut | Admin only |

## listings
| Method | Input -> Output | Purpose |
|---|---|---|
| create_listing(donor, data) | ListingIn -> ListingOut | Post surplus |
| update_listing(id, donor, data) | -> ListingOut | Edit when no active reservations conflict |
| withdraw_listing(id, donor) | -> ListingOut | Set Withdrawn |
| browse(filters, page) | category, expiring, text -> Page[ListingOut] | Available, unexpired, quantity > 0 only |
| get_listing(id) | -> ListingOut | Detail |
| list_mine(donor, status) | -> Page[ListingOut] | Donor view |

## requests
| Method | Input -> Output | Purpose |
|---|---|---|
| create_request(ngo, listing_id, qty, delivery_mode) | -> RequestOut | Validate qty and expiry |
| decide(request_id, donor, approve, pickup_time) | -> RequestOut | Approve reserves qty under lock and creates PickupSchedule; decline releases |
| cancel(request_id, ngo) | -> RequestOut | Cancel pending request |
| list_for_donor / list_for_ngo(filters) | -> Page[RequestOut] | Role views |
| confirm_receipt(request_id, ngo) | -> RequestOut | Complete donation |

## deliveries
| Method | Input -> Output | Purpose |
|---|---|---|
| open_task(request) | -> DeliveryTask | Called on approval with delivery mode |
| list_open(filters) | -> Page[TaskOut] | Volunteer browse |
| claim(task_id, volunteer) | -> TaskOut | Row lock, first claim wins, else 409 |
| update_status(task_id, volunteer, status) | PickedUp/Delivered -> TaskOut | Ordered transitions |
| list_mine(volunteer) | -> Page[TaskOut] | Volunteer history |

## expiry-job
| Method | Purpose |
|---|---|
| run_expiry_sweep(now) | Mark overdue listings Expired, close their pending requests, cancel open tasks, notify |
| start_scheduler() / stop_scheduler() | APScheduler lifecycle bound to app startup and shutdown |

## history-notifications
| Method | Input -> Output | Purpose |
|---|---|---|
| get_history(user, filters) | date, status, category -> Page[HistoryOut] | Own history |
| notify(user_id, type, message, ref) | -> Notification | Create notification |
| list_notifications(user, unread_only) | -> Page[NotificationOut] | Polled endpoint |
| mark_read(user, ids) | -> count | Mark read |

## admin
| Method | Input -> Output | Purpose |
|---|---|---|
| dashboard() | -> TotalsOut | Donation count, quantity, users by status |
| list_users(filters) | -> Page[UserOut] | User management |
| list_all(entity, filters) | -> Page | Platform-wide listings, requests, deliveries, history |
