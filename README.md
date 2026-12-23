# Proyecto 144 — Plataforma comunitaria

Plataforma independiente en construcción para participación comunitaria abierta, voluntaria, plural y transparente en Salvador Alvarado, Sinaloa. Este repositorio es autónomo y no depende de D360 OS.

## Estado del proyecto

La rama de trabajo contiene una base ejecutable Next.js + TypeScript, PostgreSQL + Prisma, identidad OIDC con Authorization Code + PKCE, sesiones opacas revocables, autorización RBAC con alcance territorial, ciclo transaccional de solicitudes y auditoría append-only.

**No está lista para producción y no constituye un canal oficial de atención.** No se ha seleccionado ni conectado un proveedor OIDC real, no hay credenciales productivas y no debe habilitarse registro público ni utilizarse información ciudadana real.

## Requisitos

- Node.js 22
- npm
- PostgreSQL 16 (PostgreSQL 15 o superior para desarrollo local)

## Inicio local

```bash
cp .env.example .env.local
# Configura DATABASE_URL para una base PostgreSQL local aislada.
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

Abrir http://localhost:3000.

> El lockfile npm revisado y versionado es una puerta pendiente de P04.4. Hasta que se incorpore, la instalación local utiliza npm install. CI genera temporalmente un lockfile y publica un artefacto de revisión antes de npm ci; no debe describirse todavía como resolución reproducible fijada por lockfile.

## Arquitectura y controles implementados

- **Identidad:** OIDC Authorization Code + PKCE, verificación de ID token con JWKS, issuer/audience y validación de nonce/claims.
- **Cuentas:** acceso restringido a cuentas previamente provisionadas y activas; no existe autorregistro público.
- **Sesiones:** tokens opacos almacenados como hashes, cookies HttpOnly y revocación del lado servidor.
- **Autorización:** RBAC y validación de alcance territorial en servidor; el navegador no determina roles, permisos ni ámbitos.
- **Solicitudes:** transiciones de estado con permiso explícito y actualización condicional dentro de una transacción PostgreSQL.
- **Auditoría:** eventos mínimos append-only, protegidos contra UPDATE y DELETE mediante trigger de base de datos.
- **Calidad:** CI con PostgreSQL, migraciones Prisma, TypeScript, ESLint, Vitest y build de producción. P04.3 (concurrencia, atomicidad y rollback) pasó CI en commit cc1e29010bbfe6138592386f28a9707538ee5f3d.

## Restricciones de seguridad y operación

- Utilizar exclusivamente datos sintéticos en desarrollo y pruebas.
- No introducir nombres, teléfonos, correos, domicilios, datos sensibles ni información política en fixtures o descripciones.
- No configurar proveedor OIDC productivo ni credenciales reales sin selección formal, revisión de seguridad y configuración controlada.
- No habilitar intake público, despliegue productivo ni canal oficial.
- P04.5 cuenta con contador PostgreSQL atómico con HMAC e integración provisional en la transición de solicitudes (429/Retry-After; fail-closed 503). Se añadió runner de mantenimiento con simulación semanal y aplicación manual condicionada por secreto adicional; retención inicial: 7 días para transacciones OIDC consumidas/expiradas y 30 días tras vencimiento de sesiones. Faltan configuración de secretos, validación del scheduler, rate limiting OIDC sujeto a proxy confiable y CI verde del estado final; no está habilitado para producción.
- Monitoreo operativo, separación de roles de base de datos, revisión legal/privacidad, validación territorial oficial y revisión independiente de seguridad siguen siendo puertas pendientes.

## Próximas puertas de aceptación

- **P04.3:** aceptado; pruebas de concurrencia y atomicidad contra PostgreSQL pasaron CI.
- **P04.4:** lockfile revisado/versionado y auditoría de dependencias. CI contiene un paso temporal para generar y exportar el lockfile auténtico; falta recuperar, revisar e incorporar el artefacto y cerrar la auditoría.
- **P04.5:** integración parcial; limpieza programada en dry-run y ejecución manual protegida; quedan configuración de secretos, validación de retención, rate limiting OIDC y CI final.
- **P04.6–P04.7:** monitoreo/protección operativa y administración segura de usuarios/permisos.

La documentación de arquitectura y seguridad en docs/ define el alcance técnico y las limitaciones vigentes. El PR #1 permanece como borrador y requiere revisión humana antes de cualquier merge.
