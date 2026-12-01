# Business Rules: marketplace-platform

## Authorization
| ID | Rule |
|---|---|
| BR-A1 | Every endpoint except register/login requires a valid JWT; the user must exist and be active. |
| BR-A2 | Role gates via `require_role`; ownership/party checks inside services. |
| BR-A3 | Client sees only own projects, proposals on them, and own contracts. |
| BR-A4 | Freelancer sees only published projects (plus those they have a proposal/contract on), own proposals and contracts. |
| BR-A5 | Admin has read access to everything, may record payments and moderate users; cannot post messages or change projects. |
| BR-A6 | Non-party access to contract data returns 404 (not 403) to avoid leaking existence. |
| BR-A7 | Admin cannot be suspended; users cannot suspend themselves. |

## Validation
| ID | Rule |
|---|---|
| BR-V1 | Email valid format, unique; password min 8 chars; full name 1-100. |
| BR-V2 | Project budget > 0; title 3-150; at least one requirement to publish; deadline not in the past on create. |
| BR-V3 | Bid amount > 0; estimated days > 0; cover letter non-empty. |
| BR-V4 | One proposal per freelancer per project. |
| BR-V5 | Milestone amount > 0; sum of milestone amounts <= contract amount. |
| BR-V6 | Deliverable needs a title and at least one of link/notes; link must be http(s). |
| BR-V7 | Rejecting a deliverable requires non-empty feedback. |
| BR-V8 | Payment amount > 0; per milestone, sum of non-failed payments <= milestone amount. |
| BR-V9 | Message body 1-2000 chars, non-blank. |
| BR-V10 | Money has at most 2 decimals; all amounts USD. |

## State and lifecycle
| ID | Rule |
|---|---|
| BR-S1 | Accepting a proposal is atomic: contract created, others rejected, project in_progress. |
| BR-S2 | Only one non-cancelled contract per project. |
| BR-S3 | Contract can be completed only when it has milestones and all are completed. |
| BR-S4 | Cancelling a contract returns the project to published; milestones are left as they are. |
| BR-S5 | Only active contracts accept new milestones, deliverables and messages; payments may still be recorded/updated while active or completed. |
| BR-S6 | Rejected deliverables remain as history; Freelancer submits a new deliverable on the same milestone. |
| BR-S7 | Accepting a deliverable completes its milestone; further deliverables on a completed milestone are refused. |
| BR-S8 | Withdraw only pending proposals, only by the owning Freelancer. |
| BR-S9 | A project with a non-cancelled contract cannot be closed or deleted. |

## Errors
Error envelope `{detail, code}`. Statuses: 400 validation/state conflict (`INVALID_STATE`, `VALIDATION_ERROR`), 401 unauthenticated, 403 role/suspended, 404 not found/not visible, 409 duplicate (`DUPLICATE_PROPOSAL`, `EMAIL_TAKEN`), 422 schema errors from FastAPI normalized to the envelope.
