# ADR-003 — Integración de identidad OIDC y autorización local

- Estado: Diseño aprobado para implementación; proveedor OIDC pendiente.
- Fecha: 2026-12-22
- Alcance: autenticación de personal autorizado y autorización de operaciones internas.
- Independencia: identidad y sesiones propias del Proyecto 144; no se federan identidades ni permisos desde D360 OS.

## Contexto

El prototipo aún no implementa autenticación. La plataforma necesita autenticar a operadores y responsables sin desarrollar un sistema casero de contraseñas. OIDC delegará la autenticación; la aplicación conservará el control de membresías, roles, permisos, alcance territorial y auditoría.

## Decisión de diseño

1. Utilizar OpenID Connect Authorization Code Flow con PKCE (S256).
2. Validar firma y algoritmo permitido, issuer exacto, audience, expiración, nonce y state; rechazar tokens inválidos o fuera de contexto.
3. Identificar al principal por el par estable `issuer + subject`; no utilizar correo como identificador primario.
4. Mantener roles, permisos, estado de cuenta y alcance territorial en la base de datos local. Los claims externos no conceden permisos de negocio.
5. Deshabilitar auto-registro y aprovisionamiento automático hasta que gobernanza apruebe el proceso de alta.
6. No vincular cuentas por coincidencia de correo. La vinculación requiere proceso administrativo verificado y auditado.
7. Aplicar MFA al proveedor para cuentas privilegiadas; requerir reautenticación para operaciones sensibles según política.
8. Mantener sesiones revocables, cookies Secure, HttpOnly y SameSite apropiado; protección CSRF y rotación de sesión tras autenticación/cambio de privilegio.
9. Registrar eventos de autenticación, cierre de sesión, denegaciones, cambios de roles y elevaciones, sin guardar tokens, secretos ni claims innecesarios.
10. No conceder acceso administrativo implícito al personal técnico ni al proveedor de identidad.

## Límites de confianza

- El proveedor OIDC acredita la autenticación, no la autorización de negocio.
- La aplicación es autoridad para asignación de roles y alcance territorial.
- El navegador y los datos enviados por el cliente son no confiables.
- Los identificadores de recursos nunca sustituyen la verificación de autorización en servidor.

## Requisitos antes de elegir proveedor

Evaluar: soporte OIDC estándar, MFA, recuperación de cuenta, revocación de sesiones, registros de seguridad, disponibilidad, exportación/portabilidad, residencia y transferencias internacionales de datos, contrato de encargado, soporte, costo total y salida del proveedor.

No se selecciona todavía Auth0, Microsoft Entra, Keycloak ni otro proveedor. La elección exige comparación documentada y aprobación explícita.

## Modelo local mínimo a implementar después de la selección

- `User`: estado y referencia externa estable.
- `Role`, `Permission`, `RolePermission`: catálogo y asignaciones.
- `UserRole`: asignación con vigencia y responsable.
- `TerritoryScope`: vínculo explícito entre usuario y unidad territorial.
- `Session` o registro de revocación: únicamente si la estrategia de sesión lo requiere.
- `AuditEvent`: actor, acción, recurso, resultado, motivo cuando aplique y marca temporal.

Los nombres son conceptuales; antes de migrar se comprobarán contra el esquema existente para evitar duplicaciones.

## Pruebas de aceptación obligatorias

- Rechazo de issuer, audience, firma, nonce, state o expiración inválidos.
- Rechazo de login CSRF y pruebas de PKCE.
- Denegación por defecto ante usuario inactivo o sin rol.
- Pruebas horizontales y verticales de permisos.
- Aislamiento entre unidades territoriales en cada consulta y mutación.
- Revocación y expiración de sesión.
- El cambio de rol o alcance invalida privilegios anteriores.
- No existe acceso a datos de contacto por el mero hecho de ser administrador técnico.
- Los logs no contienen tokens, cookies, secretos ni datos personales innecesarios.

## Consecuencias y bloqueos

Este ADR habilita la implementación del contrato interno y las pruebas de autorización, pero no autoriza despliegue ni datos reales. La autenticación real permanece bloqueada hasta elegir proveedor, aprobar altas, ratificar roles y revisar obligaciones de privacidad y seguridad.
