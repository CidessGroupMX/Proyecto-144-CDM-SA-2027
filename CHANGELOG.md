# Changelog

Los cambios relevantes de Proyecto 144 CDM SA 2027 se registran aquí.

## Unreleased
- Descubrimiento del propósito, cobertura territorial y modelo operativo inicial.
- Mapa de capacidades y hoja de ruta de 180 días.
- Modelo conceptual de dominio, límites de contexto y catálogo inicial de entidades.
- Controles de integridad cívica, privacidad y minimización de datos.
- Criterios para evaluar tecnologías sin selección prematura de stack.
- Registro de requisitos y criterios de aceptación actualizados.
- Fundación documental y gobierno inicial.

## 2026-12-22 — Package 03: Platform Engineering Foundation

- Added provisional technology-stack ADR; final selection remains subject to approval.
- Added modular-monolith reference structure and dependency rules.
- Added logical data model V1 with privacy and retention constraints.
- Added initial RBAC authorization matrix and separation-of-duties controls.
- Added CI, automated test, and pull-request evidence strategy.
- Added implementation sequence and Definition of Done.
- No runtime code, database migration, secrets, or production resources were created.
- Main remains unchanged; work is committed to the foundation branch for review.

## 2026-12-22 — Executable foundation prototype

- Added Next.js/React TypeScript application scaffold and project scripts.
- Added Prisma PostgreSQL schema and initial SQL migration for territory references, community requests, and append-only case events.
- Added a demonstration intake UI and validated API endpoint; endpoint is disabled unless explicitly enabled in local development and is blocked in every other environment.
- Added input schema tests, Vitest configuration, and GitHub Actions CI workflow.
- Updated setup and security notes. The prototype does not collect contact details and is not an official service channel.
- No authentication/authorization provider, production rate limiting, deployment, or production data handling is implemented.
- Hardened CI with job-wide `DATABASE_URL`, bounded execution time, and concurrency cancellation; removed npm cache dependency until a reviewed lockfile is committed.
- Dependency installation, database migration, automated tests, and build have not been executed in this environment; CI is configured to verify these after push/PR update.

## 2026-12-22 — Secure Community Operations foundation

- Added local identity, role, permission, time-bounded role assignment, territorial scope, and audit-event models to Prisma.
- Added the corresponding additive PostgreSQL migration; existing community request tables are preserved.
- Added a deny-by-default authorization policy requiring an active principal, explicit permission, and valid territorial scope where applicable.
- Added unit tests for inactive users, missing permissions, territorial isolation, expired scopes, and revoked scopes.
- Documented the implementation contract and the remaining OIDC/session/route integration gates.
- These controls are not yet connected to live authentication or protected endpoints; no real user accounts or citizen data should be introduced.
- Prisma generation, migration execution, tests, lint, typecheck, and build remain pending CI evidence.

## 2026-12-22 — Transactional Community Operations V1

- Added a database-backed request transition service that conditionally updates the current state, appends a case event, and records an audit event in one transaction.
- Enforced territorial scope for every `requests:*` permission, including implicit checks where callers omit a territory identifier.
- Added database-level append-only protection for audit events through a PostgreSQL trigger.
- Added tests for territorial-scope enforcement and documented transaction, concurrency, and security boundaries.
- The transition service is not exposed through an HTTP route; verified OIDC identity and secure sessions remain prerequisites.
- PostgreSQL migration execution, integration tests, Prisma generation, and CI validation remain pending.

## 2026-12-22 — OIDC Authentication and Secure Sessions V1

- Added provider-neutral OIDC discovery and Authorization Code + PKCE login initiation.
- Added callback validation for state, nonce, issuer, audience, JWKS signature, token age, expiry, issued-at, and authorized party.
- Added pre-provisioned-account enforcement: only ACTIVE users matched by exact issuer + subject receive sessions; no self-registration.
- Added opaque eight-hour server-side sessions stored as token hashes, session lookup, logout revocation, and secure HttpOnly/SameSite cookies.
- Added a protected community-request transition API with trusted-Origin checks, bounded request body, server-resolved principal, permission checks, and territorial isolation.
- Added additive PostgreSQL migration for login transactions and revocable sessions, plus configuration and security documentation.
- OIDC provider credentials and production callback configuration remain unset. Rate limiting, session/transaction cleanup, controlled-provider integration tests, dependency audit remediation, and independent security review remain required.
- CI must validate the latest schema, migration, lint, tests, and production build before this package can be considered verified.
