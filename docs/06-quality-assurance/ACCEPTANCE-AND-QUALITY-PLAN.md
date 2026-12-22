# Quality Plan & Acceptance Criteria

**Estado:** Línea base v0.1

## 1. Estrategia
Las pruebas se diseñan junto con cada paquete y se ejecutan en CI. Toda evidencia debe identificar commit, ambiente, comando, resultado y fecha.

## 2. Niveles
- Unitarias: reglas de dominio y funciones puras.
- Integración: persistencia, API, colas y adaptadores.
- Contrato: compatibilidad de interfaces internas y externas.
- End-to-end: recorridos críticos del usuario.
- Seguridad: autorización, validación, dependencias y configuración.
- Operación: health checks, migraciones, backup/restore y observabilidad.

## 3. Criterios generales de aceptación
1. Requisitos vinculados a pruebas o inspecciones.
2. Build reproducible desde un checkout limpio.
3. Suite automatizada sin fallos conocidos bloqueantes.
4. Migraciones aplicables desde una base limpia y desde la versión soportada.
5. Controles de autorización verificados en servidor.
6. No se incluyen secretos ni datos reales en fixtures.
7. Documentación y procedimiento de reversión actualizados.
8. Evidencias asociadas al commit candidato.

## 4. Evidencia
Cada paquete incluirá: resumen de cambios, lista de archivos, comandos ejecutados, resultados, limitaciones conocidas, riesgos residuales y decisión de aceptación.

## 5. Umbral de salida
No se aprueba un paquete con vulnerabilidades críticas/altas sin tratamiento formal, pruebas críticas fallidas, migraciones no verificadas o criterios obligatorios sin evidencia.
