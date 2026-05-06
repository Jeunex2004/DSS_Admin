# Implementation Plan: DSS de Misiones Exotics S.A.

**Feature Branch**: `001-misiones-exotics-dss`  
**Stack**: Next.js + TypeScript + Tailwind CSS  
**Database**: PostgreSQL con Prisma  
**Deployment**: Demo local / desarrollo; no deploy en esta fase

## Overview

Esta implementación cubrirá un prototipo funcional de un sistema de soporte de decisiones para Misiones Exotics S.A., con:
- Carga de datos de hasta 10 mercados internacionales.
- Registro y ponderación de 5 KPIs críticos.
- Motor de cálculo que genera puntaje total por país.
- Ranking comparativo y dashboard semáforo.
- Escenarios favorable, normal y desfavorable.
- Recalculo instantáneo desde un botón.

El objetivo es entregar una demo técnica que muestre la experiencia completa sin necesidad de despliegue en nube.

## Architecture

### Frontend

- `Next.js` con `TypeScript` para aplicación web.
- `Tailwind CSS` para interfaz rápida y responsive.
- Páginas principales:
  - `/` Dashboard de resultados con gráfico de barras y semáforos.
  - `/data-entry` Módulo de carga de datos y configuración de pesos.
  - `/scenarios` Vista de escenarios favorable/normal/desfavorable.
- Componentes clave:
  - `CountryTable` para la lista de mercados evaluados.
  - `ScoreCard` para mostrar semáforos y explicaciones.
  - `ScenarioPanel` para comparación de escenarios.
  - `WeightsForm` para editar pesos de KPI.

### Backend

- API routes de Next.js (`/pages/api/...`) para:
  - Crear/editar/eliminar países y valores KPI.
  - Actualizar pesos de KPI.
  - Ejecutar el cálculo de puntajes y generar ranking.
  - Consultar datos de análisis y escenarios.
- Lógica de cálculo encapsulada en un servicio compartido:
  - Normalización de valores.
  - Aplicación de pesos.
  - Cálculo de puntaje total y color semáforo.
  - Generación de escenarios (favorable/normal/desfavorable).

### Base de datos

- `PostgreSQL` como almacenamiento relacional.
- `Prisma` como ORM para modelar y migrar datos.
- Esquema inicial propuesto:
  - `Country`:
    - `id`, `name`, `isoCode`, `isActive`
  - `KpiDefinition`:
    - `id`, `name`, `key`, `description`, `weight`
  - `CountryKpiValue`:
    - `id`, `countryId`, `kpiId`, `value`, `recordedAt`
  - `AnalysisSession`:
    - `id`, `name`, `createdAt`, `updatedAt`, `scenarioType`
  - `Scenario`:
    - `id`, `analysisSessionId`, `countryId`, `type`, `score`, `alertLevel`, `explanation`

- Datos de auditoría y actualización manual permiten revisar historiales y ajustes mensuales.

## Data Model

### Entidades principales

- `País`:
  - nombre del mercado destino.
  - estado semáforo.
  - puntaje total.
- `KPI`:
  - Demanda del Mercado.
  - Tendencia de Crecimiento.
  - Precio de Mercado.
  - Barreras Arancelarias.
  - Barreras No Arancelarias / Carga Regulatoria.
- `Peso`:
  - valor asignado por usuario para cada KPI.
- `Escenario`:
  - Favorable, Normal, Desfavorable.

### Relaciones

- Un `País` tiene muchos `CountryKpiValue`.
- Un `KPI` puede asociarse a muchos valores por país.
- Un `AnalysisSession` agrupa un cálculo de ranking y sus `Scenario`.

## Implementation Details

### Cálculo de ranking

1. Validar pesos: normalizar a 100% si no se ingresan exactamente.
2. Para cada país, obtener los 5 valores KPI.
3. Aplicar la fórmula: `score = sum(value_i * weight_i)`.
4. El KPI de carga regulatoria actúa como filtro crítico:
   - Si su valor excede el umbral configurado, el país puede recibir alerta roja o exclusión prioritaria.
5. Ordenar países por `score` desc.
6. Asignar color:
   - Verde: puntaje alto y carga regulatoria aceptable.
   - Amarillo: puntaje medio o riesgo regulatorio moderado.
   - Rojo: puntaje bajo o carga regulatoria alta.

### Escenarios

- Normal: valores base ingresados.
- Favorable: ajusta los KPIs positivos +10% y los negativos -10%.
- Desfavorable: ajusta los KPIs positivos -10% y los negativos +10%.
- Los ajustes permiten mostrar sensibilidad del mercado ante fluctuaciones.

### UI/UX

- Dashboard de landing con tarjeta de resumen y gráfico de barras.
- Panel de semáforos con explicación breve de cada país.
- Formulario de carga de datos con validación numérica y límites.
- Botón "Recalcular" visible y activo en cada vista.
- Estado de carga y mensajes de error claros.

### Demo local

- No se requiere despliegue en nube.
- La aplicación podrá ejecutarse localmente con `npm run dev`.
- Se puede usar un contenedor PostgreSQL local o `postgresql://` local.
- Documentar comandos de inicio y migración en README mínimo.

## Dependencies

- `next`
- `react`
- `react-dom`
- `typescript`
- `tailwindcss`
- `postcss`
- `autoprefixer`
- `prisma`
- `@prisma/client`
- `zod` o similar para validaciones (opcional)
- `lucide-react` o iconos similares
- `recharts` o `chart.js` para gráficos de barras

## Risk and Mitigation

- Riesgo: falta de datos reales para demos.
  - Mitigar con datos de ejemplo de 5-10 países.
- Riesgo: cálculos ambiguos si los pesos no suman 100%.
  - Mitigar normalizando pesos internamente y mostrando advertencias.
- Riesgo: demasiado complejo presentar escenarios en primera versión.
  - Mitigar implementando primero los escenarios base y añadiendo visualización básica.

## Next Steps

1. Crear el proyecto Next.js con TypeScript y Tailwind.
2. Configurar Prisma y PostgreSQL local.
3. Modelar el esquema de datos.
4. Implementar API de datos y motor de cálculo.
5. Construir UI de carga y dashboard semáforo.
6. Agregar escenarios de simulación y botón de recalcular.
7. Probar con datos de ejemplo y validar flujo de usuario.
