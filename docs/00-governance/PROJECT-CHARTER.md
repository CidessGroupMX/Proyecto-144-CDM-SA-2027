# Project Charter — Proyecto 144 CDM SA 2027

**Estado:** Borrador fundacional v0.1  
**Fecha:** 2026-12-22  
**Repositorio:** `CidessGroupMX/Proyecto-144-CDM-SA-2027`

## 1. Propósito
Establecer la base de gobierno, producto e ingeniería del Proyecto 144 CDM SA 2027. Este documento no presupone funcionalidades no confirmadas; define cómo se controlará su descubrimiento, diseño y entrega.

## 2. Objetivos de esta fase
- Crear una línea base documental y técnica auditable.
- Levantar requisitos, actores, procesos y restricciones del proyecto.
- Definir arquitectura y límites de contexto antes de elegir tecnologías.
- Diseñar identidad, autorización, datos y auditoría como capacidades fundacionales.
- Establecer pruebas, despliegue y criterios de aceptación verificables.

## 3. Principios no negociables
1. Repositorio y ciclo de vida independientes de D360 OS.
2. Una sola fuente canónica para identidad, autorización y contratos compartidos.
3. Seguridad por diseño, mínimo privilegio y separación de ambientes.
4. Trazabilidad entre requisito, decisión, implementación, prueba y evidencia.
5. Cambios reversibles y migraciones versionadas.
6. No declarar implementado lo que no haya sido integrado y probado.

## 4. Alcance de la fase fundacional
Incluye descubrimiento, inventario, documentación, arquitectura objetivo, selección tecnológica justificada, configuración reproducible y diseño de controles. La construcción funcional se autorizará por paquetes con alcance y aceptación propios.

## 5. Fuera de alcance por ahora
No se fijan todavía procesos de negocio, módulos funcionales, integraciones externas, stack tecnológico, proveedores cloud ni obligaciones regulatorias específicas sin validación de requisitos.

## 6. Gobierno y control de cambios
Las decisiones arquitectónicas relevantes se registran como ADR. Todo cambio sustancial debe indicar motivación, impacto, riesgos, plan de prueba y reversión. La rama `main` es estable; el trabajo se desarrolla en ramas y se integra mediante pull request.

## 7. Criterios de salida
- Requisitos y actores iniciales validados.
- Inventario de repositorio documentado.
- Arquitectura y stack propuestos con alternativas y trade-offs.
- Modelo de identidad/autorización y estrategia de datos revisados.
- CI y pruebas mínimas reproducibles definidas.
- Riesgos, dependencias y siguientes paquetes priorizados.

## 8. Incertidumbres abiertas
El nombre del proyecto y su repositorio están confirmados. El significado operativo de “CDM SA”, usuarios, procesos, alcance funcional, jurisdicciones y requisitos de cumplimiento requieren confirmación del patrocinador.
