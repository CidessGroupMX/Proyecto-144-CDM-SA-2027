# Domain Model v0 — Conceptual

**Estado:** Modelo conceptual, no esquema físico.

## Agregados y entidades candidatas
- **TerritorialArea:** polígono, unidad de referencia, límites, fuente y versión cartográfica.
- **CommunityActivity:** actividad, programa, fecha, lugar general, responsable y estado.
- **Program:** objetivo público, población destinataria en términos generales, presupuesto, indicadores y resultados.
- **ServiceRequest:** folio, categoría, descripción mínima, estado, fechas, responsable y resolución.
- **Proposal:** propuesta comunitaria, canal, tema, estado y respuesta.
- **VolunteerProfile:** datos mínimos de contacto y disponibilidad aportados voluntariamente; separado de opiniones o afiliaciones.
- **TrainingEvent:** sesión, materiales, asistencia voluntaria y evaluación.
- **ResourceTransaction:** ingreso/gasto, categoría, autorización, comprobante y conciliación.
- **PublicMetric:** indicador agregado, periodo, metodología y fuente.
- **AuditEvent:** actor autorizado, acción, objeto, fecha y metadatos no sensibles.

## Relaciones candidatas
TerritorialArea agrupa actividades y reportes de cobertura. Program organiza actividades. ServiceRequest y Proposal pueden asociarse a una unidad territorial general solo cuando sea necesario y sin revelar domicilio individual. TrainingEvent registra participantes mínimos. ResourceTransaction se vincula a programa y aprobaciones. PublicMetric se calcula desde datos agregados.

## Restricciones de privacidad
- No incluir campos de preferencia política, afiliación partidista, intención de voto o inferencias equivalentes.
- No almacenar domicilio exacto si basta con unidad territorial amplia.
- No usar identificadores electorales ni datos comprados.
- Separar identidad/contacto de datos operativos mediante controles de acceso.
- Retener datos solo por plazo justificado y aprobado.
- Publicar resultados con umbrales de agregación para evitar reidentificación.

## Pendientes
Validar finalidad y base legal por categoría de dato, responsables de tratamiento, retención, derechos de titulares y transferencias antes de diseñar el esquema definitivo.
