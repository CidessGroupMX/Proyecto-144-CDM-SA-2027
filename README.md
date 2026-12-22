# Proyecto 144 — Plataforma comunitaria

Plataforma independiente para participación comunitaria abierta, voluntaria, plural y transparente en Salvador Alvarado, Sinaloa.

## Estado

Primera base ejecutable en construcción. Incluye interfaz de demostración, endpoint de captura deshabilitado por defecto, esquema Prisma y migración inicial. No está lista para producción ni constituye un canal oficial de atención.

## Requisitos

- Node.js 22
- npm
- PostgreSQL 15 o superior

## Inicio local

```bash
cp .env.example .env.local
# Configura DATABASE_URL para una base PostgreSQL local.
# Cambia ENABLE_DEMO_INTAKE a true solo en este entorno aislado.
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

Abrir http://localhost:3000.

## Seguridad de la demostración

- No recopila nombre, teléfono, correo ni domicilio.
- No incluir datos sensibles ni información política en la descripción.
- La API devuelve 503 por defecto y está deshabilitada en producción.
- Utiliza únicamente datos sintéticos durante el desarrollo.
- No dispone aún de autenticación, autorización por rol, protección antiabuso de producción ni canal oficial de atención.

## Arquitectura

Monolito modular TypeScript/Next.js, PostgreSQL y Prisma. La identidad OIDC, la matriz de permisos, auditoría completa, retención, endurecimiento y despliegue productivo son etapas posteriores y bloqueantes.

## Independencia

Este repositorio mantiene arquitectura, identidad, datos, permisos, dependencias, CI/CD e historial propios. No importa ni depende de D360 OS.
