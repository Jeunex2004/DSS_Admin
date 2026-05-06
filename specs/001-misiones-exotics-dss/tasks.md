# Implementation Tasks: DSS de Misiones Exotics S.A.

**Feature Branch**: `001-misiones-exotics-dss`  
**Created**: 2026-05-05  
**Status**: Draft

## 1. Setup y configuración inicial

- **TSK-001**: Inicializar el proyecto `Next.js` con TypeScript y Tailwind CSS.
- **TSK-002**: Configurar Prisma con PostgreSQL y crear el archivo de esquema inicial `schema.prisma`.
- **TSK-003**: Configurar scripts de desarrollo y migración (`dev`, `db:migrate`, `db:studio`).
- **TSK-004**: Crear datos de ejemplo para 5-10 países y valores iniciales de KPI para la demo.

## 2. Modelado de datos y backend

- **TSK-005**: Definir el modelo de datos Prisma para `Country`, `KpiDefinition`, `CountryKpiValue`, `AnalysisSession` y `Scenario`.
- **TSK-006**: Ejecutar la primera migración de Prisma para crear la base de datos local.
- **TSK-007**: Implementar los seed data de ejemplo en PostgreSQL para pruebas locales.
- **TSK-008**: Crear las API routes de Next.js para CRUD de países, KPI y pesos.
- **TSK-009**: Implementar la API de cálculo de puntajes y ranking, incluyendo el filtro de carga regulatoria.
- **TSK-010**: Implementar la API para generar y consultar escenarios favorable/normal/desfavorable.

## 3. Motor de cálculo y lógica de negocio

- **TSK-011**: Implementar servicio compartido para normalizar pesos y validar entradas.
- **TSK-012**: Implementar la fórmula de scoring: `score = sum(value_i * weight_i)`.
- **TSK-013**: Implementar la lógica de umbral de carga regulatoria como filtro crítico y alertas.
- **TSK-014**: Implementar la generación de colores semáforo (verde/amarillo/rojo) con explicaciones.
- **TSK-015**: Desarrollar la lógica de escenarios favorable, normal y desfavorable con ajustes de KPI.

## 4. Frontend: módulo de carga de datos

- **TSK-016**: Crear la página de entrada de datos (`/data-entry`) con formulario para países y KPIs.
- **TSK-017**: Implementar validación de datos numéricos y límites máximos/mínimos.
- **TSK-018**: Permitir la configuración de pesos de KPI y mostrar advertencias si no suman correctamente.
- **TSK-019**: Añadir botón de "Recalcular" que invoque la API de cálculo y actualice la vista.
- **TSK-020**: Implementar el guardado manual de datos para actualizar análisis mensuales o a demanda.

## 5. Frontend: dashboard y visualización

- **TSK-021**: Crear la página principal del dashboard (`/`) con resumen de análisis.
- **TSK-022**: Implementar un gráfico de barras para mostrar el ranking comparativo de países.
- **TSK-023**: Crear tarjetas semáforo de resultado por país con color e interpretación breve.
- **TSK-024**: Mostrar alertas específicas cuando la carga regulatoria supere el umbral.
- **TSK-025**: Implementar la vista de escenarios (`/scenarios`) con comparativa favorable/normal/desfavorable.

## 6. Calidad y pruebas

- **TSK-026**: Escribir pruebas unitarias para la lógica de cálculo de puntajes y normalización de pesos.
- **TSK-027**: Escribir pruebas de integración para las API routes principales de datos y ranking.
- **TSK-028**: Validar el flujo completo de carga de datos, recalculo y visualización en la demo.
- **TSK-029**: Probar casos límite: datos faltantes, valores no numéricos, pesos fuera de rango y más de 10 países.

## 7. Documentación y entrega de demo

- **TSK-030**: Documentar en README los pasos para iniciar la demo local y ejecutar migraciones.
- **TSK-031**: Añadir una breve guía de uso para ingresar datos, asignar pesos y usar el dashboard.
- **TSK-032**: Incluir notas sobre cómo extender el prototipo con nuevos KPIs o escenarios futuros.

## 8. Tareas opcionales / futuras

- **TSK-033**: Añadir soporte para carga masiva de países desde CSV.
- **TSK-034**: Implementar autenticación básica si se decide proteger la demo.
- **TSK-035**: Añadir métricas de rendimiento y registro de auditoría para decisiones.
