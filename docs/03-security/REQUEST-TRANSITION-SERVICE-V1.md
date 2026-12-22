# Request Transition Service V1

## Implemented service boundary

`transitionCommunityRequest` performs a request lifecycle transition in one Prisma transaction:

1. Loads the request by its public reference.
2. Evaluates the allowed state edge and its required permission.
3. Requires a valid territorial scope for the request's territory.
4. Performs a conditional update using the previously-read status to reject stale concurrent writes.
5. Appends a case event without copying the citizen's request description.
6. Writes a minimal audit event in the same transaction.

If any operation fails, the transaction rolls back. The service returns no partial success.

## Security contract

- The principal must be created on the server from a validated OIDC identity and secure session.
- The service is not an authentication mechanism. It must not be exposed through an HTTP route until that boundary exists.
- Actor ID, permissions, and territory scope are never accepted from client payloads.
- Every request transition requires territorial scope, even when the caller has the corresponding role permission.
- The service does not expose or log citizen descriptions or contact details.

## Concurrency

The status update is conditional on both request ID and the state read in the transaction. If another operation changes the state first, the update count is zero and the operation fails with `CONCURRENT_MODIFICATION`. Event and audit writes occur only after the conditional update succeeds and remain in the same transaction.

## Remaining acceptance gates

- Integration tests against PostgreSQL, including concurrent transitions and rollback behavior.
- OIDC token verification, secure session issuance, expiry, and revocation.
- Protected API route with CSRF/origin controls and request-size/rate limits.
- Database runtime role with INSERT-only access to audit events.
- Reviewed lockfile, successful CI, and human security review.

No live route or production access is enabled by this service package.
