# Paquete 03 — Platform Engineering Foundation

- Estado: especificación preparada; implementación bloqueada hasta aprobación de decisiones de arquitectura y requisitos legales.
- Rama: work/foundation-architecture

## Entregables

1. ADR-002: propuesta provisional de stack.
2. Estructura de referencia del monolito modular.
3. Modelo lógico de datos V1.
4. Matriz de autorización V1.
5. Estrategia CI y pruebas.

## Secuencia de ejecución

| Orden | Trabajo | Evidencia de aceptación |
|---|---|---|
| 1 | Aprobar stack y versiones | ADR firmado/aceptado |
| 2 | Crear estructura y lockfile | Instalación reproducible |
| 3 | Configurar validación de entorno | Arranque seguro sin secretos |
| 4 | Definir esquema y migración inicial | Migración revisada y reversible |
| 5 | Implementar identidad OIDC | Login, logout, revocación y MFA según rol |
| 6 | Implementar autorización | Pruebas negativas y aislamiento |
| 7 | Implementar primer vertical slice | Solicitud con folio, asignación y eventos |
| 8 | Integrar CI | Checks obligatorios en PR |
| 9 | Ejecutar pruebas y revisión | Evidencia reproducible y aprobación |

## Vertical slice inicial

El primer flujo funcional recomendado es: recepción de una solicitud comunitaria no sensible -> validación -> asignación a unidad operativa -> seguimiento mediante eventos -> cierre -> métrica agregada.

No incluirá perfiles políticos, segmentación de personas ni decisiones automatizadas sobre acceso a servicios. La recepción de contacto será opcional salvo que una necesidad legal/operativa justificada indique lo contrario.

## Bloqueos previos a producción

- Aprobación de stack y proveedor de identidad.
- Validación legal de avisos, consentimiento, derechos y conservación.
- Validación oficial de unidades territoriales.
- Aprobación del catálogo de programas y responsables.
- Política de respaldo, recuperación y respuesta a incidentes.
- Pruebas de seguridad y aceptación de gobernanza.

## Definition of Done

- Código y documentación versionados.
- Instalación y pruebas reproducibles.
- Sin secretos ni datos personales reales en el repositorio.
- Migraciones y contratos documentados.
- Autorización verificada en servidor.
- Auditoría habilitada en acciones críticas.
- Evidencias CI adjuntas al PR.
- Revisión humana y aprobación explícita antes de integrar a main.
