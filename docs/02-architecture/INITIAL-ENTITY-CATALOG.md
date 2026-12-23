# Initial Entity Catalog

**Estado:** Catálogo conceptual para revisión de dominio.

| Entidad | Propósito | Datos mínimos candidatos | Sensibilidad |
|---|---|---|---|
| TerritorialUnit | Referencia territorial | código, nombre, geometría oficial, vigencia, fuente | Pública |
| CommunityProgram | Definir iniciativa | código, objetivo, responsable, estado, presupuesto | Pública/financiera |
| Activity | Registrar actividad | tipo, fecha, sede general, programa, estado | Operativa |
| Proposal | Canalizar propuesta | folio, categoría, texto minimizado, estado | Puede contener datos personales |
| ServiceCase | Seguimiento de gestión | folio, categoría, responsable, fechas, resolución | Restringida |
| Volunteer | Gestionar colaboración voluntaria | identificador, contacto mínimo, consentimiento, disponibilidad | Personal |
| TrainingSession | Formación | tema, fecha, facilitador, materiales | Operativa |
| Expense/Income | Control financiero | importe, categoría, fecha, autorización, comprobante | Financiera |
| MetricSnapshot | Publicación agregada | indicador, periodo, valor agregado, metodología | Pública |
| AuditRecord | Trazabilidad | actor, acción, recurso, fecha, resultado | Restringida |

## Reglas
- No almacenar preferencias políticas ni atributos sensibles para clasificar participantes.
- No modelar votantes ni perfiles de persuasión.
- No incorporar domicilio exacto como atributo por defecto.
- Determinar la retención y base legal antes de crear tablas definitivas.
- El modelo relacional definitivo debe incluir claves, restricciones, índices, borrado lógico/físico y migraciones revisadas.
