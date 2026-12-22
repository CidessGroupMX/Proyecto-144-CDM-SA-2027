# ADR-002 — Propuesta provisional de stack tecnológico

- Estado: **Aprobado provisionalmente por el responsable del proyecto; validación operativa pendiente**
- Fecha: 2026-12-22
- Alcance: plataforma municipal Proyecto 144
- Independencia: repositorio, identidad, datos, secretos, despliegue y ciclo de vida propios; no reutiliza componentes de D360.

## Contexto y restricciones

La plataforma debe soportar formularios accesibles, gestión de solicitudes comunitarias, seguimiento, reportes agregados, auditoría y operación móvil. Debe ser mantenible por un equipo pequeño, probarse automáticamente y evitar dependencias prematuras de microservicios.

Restricciones obligatorias:
- Minimización de datos personales y separación entre contacto e información operativa.
- Autorización en servidor y denegación por defecto.
- Trazabilidad de cambios y segregación de funciones.
- Portabilidad de despliegue y exportación de datos.
- Sin perfiles de preferencias políticas, intención de voto, afiliación partidista ni segmentación persuasiva.

## Stack provisional aprobado para construcción

| Capa | Opción propuesta | Motivo | Condición |
|---|---|---|---|
| Lenguaje | TypeScript | Tipado compartido y ecosistema amplio | Revisar capacidad del equipo |
| Aplicación | Next.js, modular monolith | UI y API en un solo despliegue inicial | Mantener dominios desacoplados |
| Persistencia | PostgreSQL | Integridad relacional, transacciones y controles | Validar alojamiento, backups y residencia |
| Acceso a datos | Prisma o SQL tipado | Migraciones explícitas y consultas mantenibles | Elegir uno; no mezclar ORMs |
| Identidad | OIDC con proveedor administrado o Keycloak | Evitar implementar autenticación propia | Selección sujeta a costo, soporte y recuperación |
| Contratos API | REST + OpenAPI | Interoperabilidad y pruebas de contrato | Versionado explícito |
| Pruebas | Vitest + Playwright | Pruebas unitarias, integración y flujos críticos | CI obligatorio |
| CI | GitHub Actions | Automatización en el repositorio existente | Secretos mínimos y permisos restringidos |
| Observabilidad | Logs estructurados + métricas | Diagnóstico sin exponer datos personales | Redacción de PII |

## Decisión

Adoptar para la construcción del MVP un **monolito modular TypeScript**, Next.js, PostgreSQL, Prisma, OIDC y GitHub Actions. Esta aprobación permite implementar la base técnica; no equivale a aprobar un proveedor OIDC, alojamiento productivo ni el tratamiento de datos reales. No introducir microservicios, colas, analítica avanzada ni infraestructura compleja hasta demostrar una necesidad operacional.

La selección del proveedor OIDC y del alojamiento permanece abierta. Antes de producción se comprobarán costos, soporte, seguridad, disponibilidad, residencia/transferencia de datos y obligaciones legales.

## Criterios de aceptación

1. Cada tecnología tiene responsable, versión soportada y política de actualización.
2. La solución puede ejecutarse localmente y en CI de forma reproducible.
3. Las migraciones son versionadas y reversibles o cuentan con plan de recuperación.
4. Ninguna credencial se almacena en el repositorio.
5. Las pruebas cubren autorización, aislamiento de datos y auditoría.
6. Existe plan probado de respaldo, restauración y exportación.
7. La decisión final queda registrada en este ADR con fecha y aprobador.

## Alternativas descartadas por ahora

- Microservicios: complejidad operativa prematura.
- Base documental como almacén principal: menor ajuste a relaciones y trazabilidad transaccional.
- Autenticación casera: riesgo innecesario.
- Dependencia de un único proveedor sin exportación: riesgo de bloqueo tecnológico.
