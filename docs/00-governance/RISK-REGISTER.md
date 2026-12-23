# Initial Risk Register

| ID | Riesgo | Probabilidad | Impacto | Tratamiento | Estado |
|---|---|---|---|---|---|
| R-001 | Alcance funcional insuficientemente definido. | Alta | Alto | Descubrimiento y aprobación de requisitos antes de construir módulos. | Abierto |
| R-002 | Selección prematura de stack o proveedor. | Media | Alto | Evaluación comparativa y ADR basado en requisitos. | Abierto |
| R-003 | Modelo de autorización incompleto. | Media | Crítico | Matriz de permisos, amenazas y pruebas negativas antes de producción. | Abierto |
| R-004 | Exposición accidental de secretos o datos. | Media | Crítico | Secret management, escaneo y minimización de datos. | Abierto |
| R-005 | Deriva entre documentación y código. | Media | Alto | Revisión documental obligatoria en cada PR. | Abierto |
| R-006 | Dependencia accidental de D360 OS. | Baja | Alto | Revisar manifiestos, pipelines, identidad y contratos por separado. | Controlado por política |

## Revisión
Actualizar propietario, fecha objetivo, señales de alerta, riesgo residual y evidencia en cada revisión de arquitectura.
