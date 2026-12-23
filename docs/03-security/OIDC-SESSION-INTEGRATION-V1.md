# OIDC and Server Sessions V1

## Implemented flow

- `GET /api/auth/oidc/start` creates a short-lived login transaction, state, nonce, and PKCE S256 verifier/challenge, then redirects to the configured OIDC authorization endpoint.
- Discovery metadata is loaded from the configured issuer's well-known endpoint. The metadata issuer must exactly match configuration; authorization, token, and JWKS endpoints must use HTTPS (localhost is allowed only in development).
- `GET /api/auth/oidc/callback` requires the transaction cookie, validates the state hash and expiry, and atomically consumes the transaction to prevent replay.
- The authorization code is exchanged server-side using the PKCE verifier. The ID token is verified against the provider JWKS with exact issuer, audience, RS256/ES256 algorithm allowlist, nonce, expiry, issued-at, authorized-party, and a 10-minute maximum token age.
- The identity is resolved only by the exact OIDC issuer + subject pair. There is no automatic account creation. Only pre-provisioned ACTIVE users receive a session.
- The browser receives a cryptographically random opaque session token in an HttpOnly, SameSite=Lax cookie. Only its SHA-256 hash is stored in PostgreSQL.
- Sessions expire after eight hours and are revocable server-side. `POST /api/auth/logout` revokes the current session and requires a trusted Origin.
- The request-transition endpoint resolves the principal from the server-side session and enforces origin, payload size, local permissions, and territorial scope before the transactional workflow runs.

## Required environment

- `OIDC_ISSUER`: exact issuer value registered by the provider.
- `OIDC_CLIENT_ID`: client identifier.
- `OIDC_CLIENT_SECRET`: optional; keep only in deployment secret storage.
- `OIDC_REDIRECT_URI`: exact callback URL registered with the provider.
- `APP_BASE_URL`: canonical application origin used for same-origin request checks and post-login redirect.
- `DATABASE_URL`: PostgreSQL connection string.

No provider, tenant, client ID, client secret, or production callback URL has been selected or stored in the repository. Configure these values only after the provider is formally selected and the callback URI is registered.

## Security boundaries and remaining work

- This is a provider-neutral Authorization Code + PKCE implementation, not a claim that an external identity provider is already connected.
- The current token exchange supports a public client (no client secret) or `client_secret_post`; confirm the selected provider's permitted token-endpoint authentication method before activation.
- OIDC start and callback routes require a reachable PostgreSQL database and valid provider configuration.
- Add rate limiting for login initiation and callback abuse, periodic cleanup of expired login transactions and sessions, operational alerts, and provider key-rotation/recovery runbooks.
- Review cookie behavior behind the production reverse proxy and confirm secure HTTPS, trusted host, and canonical origin settings.
- Add integration tests with a controlled OIDC test provider, invalid signatures, wrong issuer/audience/nonce, expired tokens, replayed state, disabled users, and revoked sessions.
- Production database roles must be separated; the web runtime must not own schema objects or disable append-only audit triggers.
- Complete an independent security review before enabling real accounts.

## Explicit exclusions

No electoral-roll data, political preference, voting intention, party affiliation, individualized political persuasion, or purchased personal data is collected or inferred.
