# Modelo lógico de datos V1

- Estado: diseño lógico preliminar; no equivale a esquema físico ni migración
- Revisión obligatoria antes de persistir datos reales

## Entidades y relaciones

| Entidad | Propósito | Datos mínimos |
|---|---|---|
| UserAccount | Identidad de acceso | id, identity_subject, status, created_at |
| Role / Permission | Autorización | id, key, description |
| UserRole | Asignación de roles | user_id, role_id, scope_id |
| TerritoryUnit | Referencia territorial | id, polygon_code, unit_code, status, source_version |
| ParticipationConsent | Consentimiento voluntario | id, contact_id, purpose, granted_at, revoked_at |
| ContactVault | Datos de contacto restringidos | id, encrypted_contact, retention_until |
| CommunityRequest | Solicitud o propuesta | id, public_reference, territory_unit_id, category, status, created_at |
| RequestContactLink | Vínculo segregado | request_id, contact_id |
| CaseEvent | Historial del expediente | id, request_id, event_type, actor_id, occurred_at |
| Program | Programa comunitario | id, name, approved_version, status |
| ProgramActivity | Actividad ejecutada | id, program_id, territory_unit_id, date, status |
| ExpenseRecord | Registro financiero | id, program_id, amount, currency, evidence_ref, approved_by |
| IndicatorSnapshot | Indicadores agregados | id, indicator_key, period, value, methodology_version |
| AuditEvent | Auditoría técnica/administrativa | id, actor_id, action, object_type, object_id, timestamp |

## Reglas de integridad

- Claves primarias UUID generadas criptográficamente.
- Claves foráneas explícitas y restricciones de unicidad.
- Fechas almacenadas en UTC; presentación en zona local.
- Montos monetarios con tipo decimal y moneda explícita; nunca coma flotante.
- Estados controlados mediante catálogo o enum versionado.
- Eventos de expediente append-only; correcciones mediante nuevo evento.
- Registro de consentimiento con propósito, versión del aviso y revocación.
- Retención y eliminación sujetas a tabla de conservación aprobada.
- Datos de contacto cifrados en reposo y accesibles solo por permisos específicos.
- No usar nombre, teléfono o correo como identificador de expediente.

## Relaciones principales

- UserAccount N:M Role mediante UserRole.
- TerritoryUnit 1:N CommunityRequest.
- ContactVault 1:N CommunityRequest mediante RequestContactLink.
- CommunityRequest 1:N CaseEvent.
- Program 1:N ProgramActivity.
- Program 1:N ExpenseRecord.
- IndicatorSnapshot no expone filas individuales ni identificadores de contacto.

## Controles de privacidad

1. Separación lógica y de permisos del almacén de contactos.
2. Acceso a contacto justificado, registrado y revisable.
3. No recopilar afiliación, preferencia política, intención de voto o inferencias.
4. No importar padrones electorales ni bases adquiridas.
5. No condicionar programas o apoyos a participación política.
6. Evitar domicilio exacto; la unidad territorial agregada es suficiente para cobertura.
7. Publicación estadística con umbral mínimo y supresión de celdas pequeñas.
8. Política de retención, acceso, rectificación y eliminación validada jurídicamente.

## Pendientes antes del esquema físico

- Validación cartográfica oficial de 12 polígonos y 144 unidades de referencia.
- Definición legal de responsable, encargados y avisos de privacidad.
- Catálogo definitivo de categorías y estados.
- Plazos de conservación por clase de dato.
- Umbral anti-reidentificación para publicación.
- Aprobación de responsables y segregación de funciones financieras.

## Criterios de aceptación

- Diagrama entidad-relación revisado.
- Diccionario de datos con clasificación y propósito por campo.
- Matriz entidad/rol/operación.
- Pruebas de integridad y autorización.
- Migraciones con rollback o procedimiento de recuperación.
- Datos de prueba sintéticos; prohibido usar contactos reales en fixtures.
