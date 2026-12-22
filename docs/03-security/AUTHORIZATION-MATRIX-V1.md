# Matriz inicial de autorización V1

- Estado: propuesta de control; requiere ratificación de gobernanza
- Modelo: RBAC con alcance territorial y verificaciones de contexto
- Principio: deny by default

## Roles propuestos

| Rol | Función |
|---|---|
| PlatformAdmin | Administración técnica; sin acceso rutinario a contenido personal |
| GovernanceAdmin | Catálogos, políticas y configuración aprobada |
| TerritorialCoordinator | Coordinación operativa en alcance asignado |
| CaseOperator | Gestión de solicitudes asignadas |
| ProgramManager | Actividades y resultados de programas |
| FinancePreparer | Captura de comprobantes y gastos |
| FinanceApprover | Aprobación independiente de gastos |
| Auditor | Lectura de evidencia y bitácoras |
| ObservatoryPublisher | Publicación de indicadores agregados |
| Participant | Consulta o gestión de su propia participación cuando el canal lo permita |

Los nombres son etiquetas de diseño, no nombramientos de personas.

## Matriz de alto nivel

| Recurso/acción | Admin técnico | Coordinador | Operador | Finanzas prepara | Finanzas aprueba | Auditor | Publicador |
|---|---:|---:|---:|---:|---:|---:|---:|
| Configuración técnica | Sí | No | No | No | No | Lectura | No |
| Unidad territorial | Sí | Alcance | Lectura | No | No | Lectura | Agregado |
| Solicitud | Sin contenido por defecto | Alcance | Asignada | No | No | Lectura justificada | Agregado |
| Datos de contacto | No por defecto | No por defecto | Mínimo necesario | No | No | Acceso auditado | No |
| Programa/actividad | Configuración | Alcance | Captura asignada | No | No | Lectura | Agregado |
| Gasto | No | Lectura limitada | No | Crear/editar borrador | Aprobar/rechazar | Lectura | Agregado |
| Indicadores | No | Lectura agregada | No | No | No | Lectura | Publicar agregado |
| Auditoría | Técnica acotada | No | No | No | No | Lectura | No |

## Controles obligatorios

- Las autorizaciones se aplican en servidor, no solo en la interfaz.
- El alcance territorial se valida en cada operación y consulta.
- Separación entre preparador y aprobador financiero.
- Elevación temporal de privilegios, con motivo y expiración.
- MFA para roles privilegiados.
- Sesiones revocables y límites de intentos.
- Acceso excepcional a contacto con motivo, aprobación cuando aplique y auditoría.
- Las bitácoras no almacenan contraseñas, tokens ni contenido sensible innecesario.
- El administrador técnico no recibe acceso implícito a expedientes ni contactos.
- Las pruebas incluyen acceso horizontal/vertical indebido y aislamiento entre unidades.

## Prohibiciones funcionales

No se crean campos, permisos, reportes o filtros para afiliación partidista, preferencia política, intención de voto, persuasión individual o segmentación política. No se importan padrones electorales ni datos adquiridos para esos fines.

## Criterios de aceptación

1. Matriz aprobada por gobernanza.
2. Cada endpoint protegido tiene política explícita.
3. Pruebas negativas para cada combinación no autorizada.
4. Auditoría de accesos a datos restringidos.
5. Revisión periódica de roles y bajas inmediatas al terminar la función.
