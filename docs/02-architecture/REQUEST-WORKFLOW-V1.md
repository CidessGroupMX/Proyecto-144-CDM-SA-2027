# Community Request Workflow V1

The workflow defines the minimum technical lifecycle for a community request. It does not define or approve the ten community programs, public service commitments, response SLAs, or municipal authority.

| Current state | Next state | Required permission |
|---|---|---|
| RECEIVED | VALIDATED | requests:validate |
| RECEIVED | REJECTED | requests:reject |
| VALIDATED | ASSIGNED | requests:assign |
| VALIDATED | REJECTED | requests:reject |
| ASSIGNED | IN_PROGRESS | requests:work |
| IN_PROGRESS | RESOLVED | requests:resolve |
| RESOLVED | CLOSED | requests:close |
| RESOLVED | IN_PROGRESS | requests:reopen |

All other transitions are denied. CLOSED and REJECTED are terminal in V1. Reopening a RESOLVED request is an explicit, separately permissioned transition.

## Implementation requirements

- Validate the transition on the server, never in the browser alone.
- Load the current state from PostgreSQL inside a transaction.
- Authorize the actor using a verified identity, local permissions, and territorial scope.
- Use a conditional update or transaction-level concurrency control to prevent stale-state overwrites.
- Persist the state change, case event, and audit event atomically.
- Do not accept actor identity, permission codes, or territory authority from request payloads.
- Do not expose contact data or infer political preference from case activity.

## Acceptance criteria

- Every allowed edge requires its named permission.
- Skipped transitions and transitions from terminal states fail closed.
- A resolved case can only be reopened with requests:reopen.
- Concurrent transitions cannot silently overwrite one another.
- State change, case event, and audit event either all commit or all roll back.
