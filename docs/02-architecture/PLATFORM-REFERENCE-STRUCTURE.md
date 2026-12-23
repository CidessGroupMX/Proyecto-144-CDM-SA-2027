# Estructura de referencia de la plataforma

- Estado: propuesta técnica, no código ejecutable
- Rama de trabajo: work/foundation-architecture

## Estructura propuesta

```text
/
├── apps/
│   └── web/                  # Aplicación web y endpoints HTTP
├── packages/
│   ├── domain/               # Entidades, reglas y políticas puras
│   ├── application/          # Casos de uso y orquestación
│   ├── infrastructure/       # Persistencia, correo, almacenamiento
│   ├── contracts/            # DTO, esquemas y OpenAPI
│   └── testkit/              # Fixtures y utilidades de prueba
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── policies/
├── docs/
├── scripts/
├── .github/
│   └── workflows/
├── .env.example
├── package.json
└── README.md
```

## Límites de dominio iniciales

1. Identity & Access: autenticación federada, sesiones, roles y permisos.
2. Territorial Reference: polígonos y unidades de referencia; no almacena domicilios particulares como requisito de cobertura.
3. Community Participation: consentimiento, registro voluntario y revocación.
4. Requests & Cases: recepción, folio, asignación, seguimiento y cierre.
5. Programs: catálogo y ejecución de programas comunitarios aprobados.
6. Observatory: indicadores agregados y publicación segura.
7. Finance & Accountability: presupuesto, egresos, comprobación y auditoría.
8. Audit & Compliance: eventos de seguridad, acceso y cambios relevantes.

Los módulos comparten contratos explícitos; no deben consultar tablas internas de otros dominios directamente. Las operaciones transaccionales se coordinan desde la capa de aplicación.

## Reglas de dependencia

- UI -> application -> domain.
- Infrastructure implementa puertos definidos por application/domain.
- Domain no importa frameworks, ORM, proveedores de identidad ni SDK externos.
- Contracts no contiene secretos ni lógica de negocio.
- Los módulos no comparten modelos mutables ni repositorios globales.
- Ningún módulo depende de D360 OS o de sus paquetes.

## Entornos

- local: desarrollo con datos sintéticos.
- test: pruebas automatizadas aisladas.
- staging: validación previa con datos sintéticos o anonimizados.
- production: datos reales, acceso restringido, monitoreo y respaldos.

## Configuración

Las variables se validan al iniciar. `.env.example` documenta nombres y valores ficticios, nunca secretos. Los secretos reales se inyectan desde el gestor seguro del entorno. La aplicación debe fallar al arrancar si falta una variable crítica.

## Regla de datos

La información de contacto se almacena separada del expediente operativo mediante identificadores internos no significativos. Los reportes públicos usan agregación y supresión de grupos pequeños. No se implementa búsqueda por preferencia política, intención de voto, afiliación partidista ni inferencias de ese tipo.
