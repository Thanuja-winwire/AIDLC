# Domain Entities — crm-app

Source: specs.md, code-map.md (data section), approved functional design answers.

## Entities
### User
- Fields: id, name, email (unique, case-insensitive), password_hash, role (`admin` | `sales_executive`), is_active, created_at.
- Invariants: email unique; role is one of two values; a deactivated user cannot log in; at least one active admin must always exist.

### Customer
- Fields: id, name (required), company, email, phone, address, notes, owner_id, created_at, updated_at.
- Owner: exactly one User. Never hard-deleted.

### PipelineStage
- Fields: id, name (unique), position (0-based, contiguous), is_won, is_lost.
- Invariants: never both is_won and is_lost. Defaults: New, Contacted, Qualified, Proposal, Negotiation, Won (is_won), Lost (is_lost).

### Lead
- Fields: id, name (required), company, email, phone, source, estimated_value (>= 0, default 0), status (`open` | `won` | `lost` | `converted`), stage_id, owner_id, customer_id (nullable), created_at, updated_at.
- Never hard-deleted. Status is derived from the stage (see business rules), except `converted`.

### StageHistory
- Fields: id, lead_id, from_stage_id (null on creation), to_stage_id, changed_by, changed_at.
- Append-only.

### Reminder
- Fields: id, title (required), note, due_at, status (`pending` | `completed`), completed_at, owner_id, customer_id, lead_id, created_at.
- Exactly one of customer_id / lead_id is set. Derived: is_overdue = status pending and due_at < now.

### Interaction
- Fields: id, type (`call` | `email` | `meeting` | `note`), summary (required), occurred_at (default now), author_id, customer_id, lead_id, created_at.
- Exactly one of customer_id / lead_id is set. Immutable after creation (delete only).

## Relationships
```
User 1---* Customer (owner)
User 1---* Lead (owner)
User 1---* Reminder (owner)
User 1---* Interaction (author)
Customer 1---* Lead (optional link, customer_id)
PipelineStage 1---* Lead
Lead 1---* StageHistory
Lead / Customer 1---* Reminder
Lead / Customer 1---* Interaction
```

## Derived Metrics (not stored)
- pipeline_value = sum(estimated_value) of leads with status `open`.
- won_revenue = sum(estimated_value) of leads with status `won` closed in range.
