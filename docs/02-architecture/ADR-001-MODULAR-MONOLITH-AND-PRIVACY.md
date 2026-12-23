# ADR-001: Modular Monolith and Privacy-First Data Boundaries

- Estado: Propuesta
- Fecha: 2026-12-22

## Contexto
El proyecto requiere capacidades comunitarias diversas, pero su volumen, equipo, presupuesto, integraciones y objetivos de disponibilidad aún no están cuantificados. La información personal debe minimizarse y la participación debe permanecer voluntaria y no condicionada.

## Decisión propuesta
Iniciar el diseño con una aplicación modular y límites de dominio explícitos, sin distribuir servicios físicos hasta que exista evidencia técnica y operativa. Separar los contextos de identidad/contacto, operación comunitaria, finanzas y analítica agregada.

## Alternativas
- Microservicios desde el inicio: mayor complejidad operativa y de seguridad sin requisitos que la justifiquen.
- Aplicación monolítica sin módulos: menor complejidad inicial, pero acoplamiento y límites de datos débiles.
- Monolito modular: equilibrio inicial; permite extraer componentes si métricas y necesidades lo justifican.

## Consecuencias
Se priorizan contratos internos claros, pruebas de límites entre módulos y controles de acceso por contexto. La selección de lenguaje, framework, base de datos y hosting permanece pendiente de evaluación.

## Salvaguardas
No recopilar ni inferir preferencias políticas. No habilitar segmentación política individualizada. Analítica e informes públicos basados en datos agregados y minimizados.

## Revisión
Revisar cuando se conozcan volumen, integraciones, equipo, disponibilidad requerida y costo total de operación.
