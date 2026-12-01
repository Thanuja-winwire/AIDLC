# Services: marketplace-platform

Each backend module's `service.py` is the service layer; routers stay thin (parse, authorize by role dependency, call service, return schema). Services own business rules and ownership checks, and commit transactions.

| Service | Responsibility | Collaborates with |
|---|---|---|
| AuthService | Registration, credential verification, token issue, suspended check | core.security |
| AdminService | User moderation, platform-wide reads | models only |
| ProjectService | Project lifecycle and requirement items | models |
| ProposalService | Proposal lifecycle; acceptance orchestration | ContractService (creates contract), ProjectService state |
| ContractService | Contract reads and status changes | models |
| MilestoneService | Milestone CRUD and amount-cap rule | ContractService (access check) |
| DeliverableService | Submission and review; completes milestone on accept | MilestoneService |
| MessageService | Thread read/write by parties | ContractService (access check) |
| PaymentService | Payment records and totals | MilestoneService, ContractService |
| DashboardService | Aggregated role summaries | read-only on others |

## Orchestration: accept proposal (single transaction)
1. Verify caller is the project's Client and proposal is pending.
2. Mark proposal accepted; reject other pending proposals.
3. Create contract (amount = bid amount, status active).
4. Set project status in_progress.
5. Commit; any failure rolls back everything.

## Orchestration: accept deliverable
1. Verify Client owns the contract and deliverable is submitted.
2. Mark deliverable accepted; mark its milestone completed.

## Shared access helper
`contracts.service.get_contract_for_user(db, user, id)` returns the contract only for its Client, its Freelancer, or Admin; otherwise raises 403/404. All contract-scoped services use it.

## Error handling
Services raise `AppError(status, code, detail)`; a global handler renders `{detail, code}` (validation errors also use this envelope, code `validation_error`).
