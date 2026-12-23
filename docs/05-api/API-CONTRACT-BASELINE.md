# API Contract Baseline

**Estado:** Convenciones propuestas; no hay API implementada.

## Principios
- Contratos explícitos, versionados y revisables.
- Validación de entradas en límites de confianza.
- Errores consistentes sin filtrar detalles internos.
- Autenticación y autorización en servidor.
- Paginación, límites y filtros documentados.
- Idempotencia en operaciones donde el reintento pueda duplicar efectos.
- Trazabilidad mediante identificadores de correlación.
- Compatibilidad y política de deprecación documentadas.

## Contrato por operación
Método/ruta, propósito, actor autorizado, esquema de entrada, esquema de salida, errores, efectos secundarios, idempotencia, límites, auditoría y pruebas.

## Seguridad
TLS, controles de acceso por objeto y función, límites de tasa, protección contra abuso, validación de contenido y registro seguro.

## Especificación
Se evaluará OpenAPI cuando se seleccione el stack y el estilo de API. No se genera un contrato ficticio antes de conocer los casos de uso.
