# Domain Entities: food-rescue-platform

All timestamps are UTC. All ids are UUIDs. Every table has created_at and updated_at.

## Entities

### User
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| email | string | unique, lowercase |
| password_hash | string | |
| role | enum Role | DONOR, NGO, VOLUNTEER, ADMIN |
| status | enum UserStatus | PENDING, ACTIVE, REJECTED, DEACTIVATED |
| org_name | string | required for DONOR and NGO |
| contact_name, phone | string | |
| address | string | required for DONOR and NGO |

Volunteers are ACTIVE on registration. Donors and NGOs start PENDING. Admins are seeded.

### Listing
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| donor_id | uuid | FK User |
| title, description | string | |
| category | enum | PREPARED, PRODUCE, BAKERY, DAIRY, PACKAGED, OTHER |
| quantity_total | decimal | > 0 |
| quantity_reserved | decimal | sum of quantities of APPROVED requests (non-closed) |
| unit | string | kg, portions, items |
| expiry_at | timestamp | must be in the future at creation |
| pickup_address | string | defaults to donor address |
| pickup_window_start, pickup_window_end | timestamp | end > start, end <= expiry_at |
| allergen_notes | string | |
| status | enum ListingStatus | AVAILABLE, FULLY_RESERVED, EXPIRED, WITHDRAWN |

Derived: quantity_remaining = quantity_total - quantity_reserved. expiring_soon = status in (AVAILABLE) and expiry_at - now <= 24h.

### DonationRequest
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| listing_id | uuid | FK Listing |
| ngo_id | uuid | FK User |
| quantity | decimal | > 0 |
| fulfilment | enum | SELF_PICKUP, VOLUNTEER_DELIVERY |
| dropoff_address | string | NGO address by default |
| status | enum RequestStatus | PENDING, APPROVED, DECLINED, CANCELLED, CLOSED, COMPLETED |
| pickup_time | timestamp | set at approval |
| decline_reason | string | optional |
| completed_at | timestamp | |

Constraint: at most one active (PENDING or APPROVED) request per (listing, NGO).

### DeliveryTask
| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| request_id | uuid | FK DonationRequest, unique |
| volunteer_id | uuid | FK User, nullable until claimed |
| status | enum DeliveryStatus | OPEN, CLAIMED, PICKED_UP, DELIVERED, CANCELLED |
| claimed_at, picked_up_at, delivered_at | timestamp | |

### Notification
id, user_id, type (enum), message, related_type, related_id, is_read (bool), created_at.

### DonationHistory
Immutable snapshot written when a request reaches a terminal state: id, request_id, donor_id, ngo_id, volunteer_id (nullable), listing_title, category, quantity, unit, final_status (COMPLETED, DECLINED, CANCELLED, CLOSED), occurred_at.

## Relationships
- User (donor) 1..* Listing
- Listing 1..* DonationRequest
- User (NGO) 1..* DonationRequest
- DonationRequest 0..1 DeliveryTask
- User (volunteer) 0..* DeliveryTask
- User 0..* Notification
- DonationRequest 0..1 DonationHistory

## State Machines

### Listing
AVAILABLE -> FULLY_RESERVED (remaining reaches 0)
FULLY_RESERVED -> AVAILABLE (reserved quantity returned)
AVAILABLE or FULLY_RESERVED -> EXPIRED (expiry job)
AVAILABLE -> WITHDRAWN (donor, only with no APPROVED requests)
EXPIRED and WITHDRAWN are terminal.

### DonationRequest
PENDING -> APPROVED | DECLINED | CANCELLED (NGO) | CLOSED (listing expired or withdrawn)
APPROVED -> COMPLETED | CANCELLED (donor or NGO) | CLOSED (listing expired)
DECLINED, CANCELLED, CLOSED, COMPLETED are terminal.

### DeliveryTask
OPEN -> CLAIMED -> PICKED_UP -> DELIVERED
CLAIMED -> OPEN (volunteer releases)
OPEN or CLAIMED -> CANCELLED (request cancelled or closed)
