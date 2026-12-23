# Authorization implementation V1 — technical contract

- Status: implemented as a pure policy module and relational schema; not yet connected to OIDC or protected routes.
- Date: 2026-12-22

## Data structures added

- `User`: local account linked by the stable OIDC pair `issuer + subject`; status defaults to `PENDING`.
- `Role` and `Permission`: local catalogs.
- `RolePermission`: many-to-many role/permission assignment.
- `UserRole`: time-bounded and revocable user role assignment.
- `TerritoryScope`: time-bounded and revocable user-to-territory assignment.
- `AuditEvent`: append-oriented event record with actor, action, resource, outcome and reason code.

No roles or permissions are seeded by default. An empty permission set therefore grants no operational access.

## Policy contract

`src/lib/authorization.ts` implements a pure deny-by-default policy:
1. Principal must exist and be ACTIVE.
2. Required permission must be explicitly present.
3. If a territory is requested, the principal must have a matching, unrevoked scope active at the evaluation time.
4. An expired, future-dated, revoked or unrelated scope is denied.

The module does not authenticate users, load permissions from the database, issue sessions, or write audit events. Callers must not build a principal from browser-supplied role or permission values.

## Integration requirements before route protection

- Resolve OIDC subject server-side and map it to the local User record.
- Reject PENDING, SUSPENDED and DISABLED users.
- Load only currently valid UserRole and RolePermission assignments.
- Resolve territory scope from database records, never from an untrusted client claim.
- Call the policy on every protected read and mutation.
- Record success and denial outcomes in AuditEvent without tokens, cookies or unnecessary personal data.
- Apply authorization to list queries before pagination to prevent cross-territory leakage.
- Add database integration tests and endpoint-level 401/403 tests.

## Current limitations

- No OIDC provider or callback implementation.
- No session cookie or CSRF implementation.
- No route currently uses this policy; the public demo endpoint remains development-only.
- No production audit writer, rate limiter or security monitoring.
- Migration and Prisma generation have not yet been executed against PostgreSQL.

## Acceptance gates

1. Prisma schema validation and migration deploy succeed on a clean PostgreSQL database.
2. Unit tests cover inactive principals, missing permissions, missing/expired/revoked scopes.
3. Endpoint tests prove unauthorized requests cannot read or mutate resources.
4. Role and territory changes are audited and become effective immediately.
5. Security review approves the provider, session design, account lifecycle and operational procedures.
