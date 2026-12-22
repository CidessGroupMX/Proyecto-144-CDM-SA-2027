# System Context & Domain Boundaries

**Estado:** Propuesta lógica inicial.

## Actores externos
- Ciudadanía y participantes voluntarios.
- Consejo y coordinaciones del proyecto.
- Responsables de programas y facilitadores.
- Revisores/auditores autorizados.
- Instituciones receptoras de gestiones, solo mediante canales autorizados.

## Límites del sistema
El sistema apoya la gestión comunitaria y la rendición de cuentas. No sustituye sistemas oficiales, no promete resolver trámites de terceros y no representa afiliación o registro electoral.

## Contextos funcionales candidatos
1. Governance: políticas, decisiones, responsables y actas.
2. Territory: polígonos y unidades de referencia.
3. Community Engagement: propuestas, solicitudes y actividades.
4. Programs: programas, ejecución y evaluación.
5. Learning: formación y sesiones.
6. Resources: presupuesto, ingresos, gastos y comprobantes.
7. Observatory: indicadores agregados y publicaciones.
8. Identity & Access: autenticación, autorización y auditoría.

## Dependencias entre contextos
Los contextos se comunican mediante contratos explícitos. Observatory consume métricas agregadas; no debe consultar directamente datos de contacto o expedientes identificables. Resources mantiene separación de funciones y trazabilidad financiera.

## Integraciones
No se presume integración con padrones, bases electorales, redes publicitarias ni proveedores de datos personales. Cualquier integración futura requiere finalidad legítima, evaluación de privacidad, autorización y ADR.
