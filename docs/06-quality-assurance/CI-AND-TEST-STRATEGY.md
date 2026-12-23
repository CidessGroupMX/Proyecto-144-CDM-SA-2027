# Estrategia CI y pruebas automatizadas

- Estado: especificación previa a implementación
- Objetivo: bloquear cambios inseguros o no reproducibles antes de integrar

## Pipeline requerido

1. Checkout de commit.
2. Instalación reproducible desde lockfile.
3. Validación de formato y lint.
4. Verificación de tipos.
5. Pruebas unitarias del dominio.
6. Pruebas de integración con base de datos efímera.
7. Validación de migraciones desde base vacía y desde versión anterior.
8. Pruebas de autorización y privacidad.
9. Pruebas de contrato OpenAPI.
10. Build de producción.
11. Análisis de dependencias y secretos.
12. Publicación de resultados como checks del Pull Request.

No se despliega a producción desde una rama de trabajo.

## Pirámide de pruebas

- Unitarias: reglas de dominio, transiciones de estado, validadores.
- Integración: repositorios, transacciones, migraciones y cifrado.
- Contrato: esquema API, códigos de error y compatibilidad.
- E2E: consentimiento, alta de solicitud, seguimiento, cierre, revocación y publicación agregada.
- Seguridad: autorización denegada, aislamiento territorial, escalamiento de privilegios y exposición accidental de datos.

## Casos mínimos críticos

- Un operador no puede consultar solicitudes fuera de su alcance.
- Un usuario sin permiso no puede consultar datos de contacto.
- Revocar consentimiento bloquea usos futuros que dependan de ese consentimiento.
- Un gasto no puede aprobarlo quien lo preparó.
- Un expediente conserva historial de eventos.
- Una celda estadística bajo umbral no se publica.
- Los logs no incluyen tokens ni datos de contacto.
- Una migración no elimina datos sin aprobación y respaldo.
- Los datos de prueba son sintéticos.

## Seguridad del pipeline

- Permisos mínimos para GITHUB_TOKEN.
- Acciones fijadas a versiones o SHA revisados.
- Secretos solo en almacenes de GitHub Actions/entorno, nunca en YAML ni logs.
- Dependabot o mecanismo equivalente para actualizaciones.
- Escaneo de secretos y dependencias.
- Protección de rama principal y revisión requerida antes de integrar.
- Artefactos de build identificados por commit.

## Umbrales de aceptación

No se fija porcentaje de cobertura como sustituto de calidad. Los flujos críticos y las reglas de autorización deben tener pruebas explícitas. El pipeline debe terminar en estado verde para aceptar una integración; fallos de seguridad son bloqueantes.

## Evidencias por Pull Request

- Resumen de cambios y riesgos.
- Resultado de lint, tipos, pruebas y build.
- Resultado de análisis de dependencias y secretos.
- Migraciones generadas y plan de reversión.
- Capturas o reporte E2E sin datos reales.
- Confirmación de que no se añadieron atributos políticos prohibidos.
