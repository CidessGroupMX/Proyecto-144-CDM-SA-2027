# Architecture Baseline — Proyecto 144 CDM SA 2027

**Estado:** Propuesta para revisión v0.1

## 1. Restricciones confirmadas
- Producto y repositorio autónomos.
- Sin reutilización implícita de módulos, identidad, permisos, datos o pipelines de D360 OS.
- Diseño incremental, verificable y documentado.
- No se ha confirmado todavía un stack tecnológico.

## 2. Método arquitectónico
La arquitectura se definirá a partir de requisitos y atributos de calidad: seguridad, disponibilidad, rendimiento, mantenibilidad, interoperabilidad, observabilidad, recuperación y costo operativo.

## 3. Dominios lógicos por evaluar
- Experiencia y canales.
- Aplicación/API y casos de uso.
- Identidad y control de acceso.
- Dominio y reglas de negocio.
- Persistencia y gestión de datos.
- Integraciones y mensajería.
- Auditoría, observabilidad y operaciones.

Estos son límites de análisis, no módulos aprobados ni servicios físicos obligatorios.

## 4. Reglas de diseño
- Preferir un monolito modular inicialmente salvo evidencia que justifique distribución.
- Separar dominio, aplicación, adaptadores e infraestructura.
- Validar autorización en el servidor; no confiar en controles de interfaz.
- Definir contratos versionados y validación de entrada/salida.
- Centralizar configuración por ambiente y mantener secretos fuera del repositorio.
- Versionar esquema y migraciones; toda migración debe tener estrategia de despliegue y recuperación.
- Instrumentar logs estructurados, métricas y trazas sin registrar secretos ni datos sensibles innecesarios.

## 5. Decisiones pendientes
Stack, framework, base de datos, proveedor de identidad, hosting, estrategia multiempresa/multitenant, residencia de datos, integraciones y objetivos SLO. Cada elección requiere requisitos, alternativas, evaluación y ADR.

## 6. Diagrama conceptual
```text
Canales / Usuarios
       |
Experiencia de usuario
       |
API / Casos de uso
       |
Dominio y reglas de negocio
  |        |         |
Identidad Datos   Integraciones
  |        |         |
Auditoría / Observabilidad / Operación
```

El diagrama expresa responsabilidades lógicas; no implica despliegues separados.
