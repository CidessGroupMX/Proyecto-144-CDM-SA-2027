# Principal Loading and Audit V1

## Purpose

Connect the provider-neutral authorization policy to provisioned local accounts without allowing browser-controlled roles or permissions to become authority.

## Identity resolution contract

1. The future OIDC adapter validates the token (signature, issuer, audience, expiry, nonce and state) and completes Authorization Code + PKCE.
2. Only the verified `iss` and `sub` claims are passed to `loadAuthorizationPrincipal`.
3. The loader resolves the pre-provisioned account by the unique issuer/subject pair. Unknown identities return no principal; there is no automatic registration.
4. Only role assignments and territory scopes active at the supplied server time are loaded.
5. Effective permissions are derived from local Role -> RolePermission -> Permission records.
6. The caller must pass the returned principal to the authorization policy and supply a territoryUnitId for every territorial resource.

The loader is not an OIDC validator and must not be called with unverified request-body values.

## Audit contract

- `writeAuditEvent` accepts a transaction client so the business change and its audit record can commit or roll back together.
- Record action, resource, outcome, reason code, actor and correlation/request ID only as needed.
- Never record bearer tokens, session cookies, secrets, full citizen descriptions, or unnecessary personal data.
- Production database credentials must not have UPDATE or DELETE privileges on `audit_events`. A separate migration/maintenance role may be used under controlled operations.
- Retention, export, monitoring, and access review require a documented policy before production.

## Current boundary

This package adds the database principal loader and audit writer only. There is still no OIDC provider, token verifier, session cookie implementation, session revocation store, protected API integration, database-backed test, or production DB privilege migration. No route may treat this package alone as authentication.

## Acceptance criteria

- Unknown issuer/subject returns null.
- Pending, suspended, and disabled accounts are not authorized.
- Expired or revoked role assignments and territory scopes are excluded.
- Permissions come only from local role-permission relations.
- Audit writes use the caller's transaction and omit secrets/PII.
- Protected routes remain closed until a real verified identity adapter and session boundary are implemented.
