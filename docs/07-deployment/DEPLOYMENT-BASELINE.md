# Deployment & Operations Baseline

**Estado:** Política de referencia; plataforma pendiente.

## Ambientes
Como mínimo se evaluarán desarrollo, pruebas/staging y producción, con aislamiento de credenciales, datos y permisos.

## Entrega
- Builds reproducibles y artefactos identificables por commit.
- Configuración externa al código.
- Secretos en un gestor adecuado, nunca en Git.
- Migraciones versionadas y revisadas.
- Health/readiness checks y observabilidad.
- Procedimiento documentado de rollback y recuperación.

## Promoción
Cambios pasan por pruebas y revisión antes de producción. La aprobación de producción debe ser explícita y auditable.

## Recuperación
Definir RPO, RTO, frecuencia de respaldos, cifrado, retención y pruebas de restauración según criticidad del negocio.

## Pendientes
Proveedor, regiones, topología, dominios, certificados, estrategia de continuidad y objetivos SLO se decidirán tras requisitos y análisis de costos/riesgos.
