# Identity & Authorization Baseline

**Estado:** Diseño inicial; no implementado.

## 1. Objetivo
Definir controles de identidad y autorización antes de habilitar operaciones de negocio.

## 2. Entidades conceptuales
- **Principal:** usuario humano o identidad de servicio autenticada.
- **Organization/Tenant:** ámbito organizacional, únicamente si los requisitos confirman multiempresa.
- **Membership:** relación entre principal y ámbito organizacional.
- **Role:** agrupación administrable de permisos.
- **Permission:** acción específica sobre un recurso.
- **Session/Credential:** mecanismo y estado de autenticación.
- **AuditEvent:** registro de eventos de seguridad y administración.

El modelo físico y sus cardinalidades quedan pendientes del descubrimiento funcional.

## 3. Controles mínimos
- Autenticación robusta y gestión segura de sesiones.
- Autorización en servidor con denegación por defecto.
- Mínimo privilegio y separación de funciones.
- Protección contra escalamiento horizontal y vertical de privilegios.
- MFA para cuentas privilegiadas y operaciones sensibles, sujeto a política aprobada.
- Revocación de sesiones y credenciales.
- Secretos gestionados fuera del código.
- Registro de cambios de roles, permisos, accesos y acciones administrativas.

## 4. Reglas de implementación
- No confiar en roles o claims enviados por el cliente.
- Validar el contexto organizacional en cada operación que lo requiera.
- Evitar identificadores predecibles como único control de acceso.
- No almacenar contraseñas en texto claro; utilizar un proveedor probado o hashing adaptativo moderno.
- Aplicar límites de intentos y protección contra abuso.
- Minimizar datos personales en logs.

## 5. Pruebas obligatorias
Matriz de autorización por rol/permiso/recurso; acceso no autorizado; aislamiento entre organizaciones si aplica; revocación; expiración de sesión; elevación de privilegios; auditoría de cambios.

## 6. Estado
Este documento es una línea base de diseño. No acredita que exista autenticación, autorización ni base de datos funcional.
