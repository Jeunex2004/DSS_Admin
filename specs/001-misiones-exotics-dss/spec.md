# Feature Specification: DSS de Apoyo a la Toma de Decisiones para Misiones Exotics S.A.

**Feature Branch**: `001-misiones-exotics-dss`  
**Created**: 2026-05-05  
**Status**: Draft  
**Input**: User description: "Crear un sistema DSS en la nube para Misiones Exotics S.A. que use 5 KPIs y escenarios favorables, normales y desfavorables para generar rankings de mercados y alertas visuales tipo semáforo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ingreso de datos y generación de ranking (Priority: P1)
Como analista administrativo, quiero cargar los datos de mercado de hasta 10 países y los pesos de los 5 KPIs críticos para que el sistema calcule un puntaje comparativo y entregue un ranking confiable.

**Why this priority**: El valor principal es reducir de 2-3 días de trabajo manual a un proceso instantáneo, eliminando errores humanos y acelerando la decisión estratégica.

**Independent Test**: Cargar datos de 5 países, asignar pesos y verificar que el motor calcule un puntaje total y ordene un ranking correctamente.

**Acceptance Scenarios**:
1. **Given** datos completos para 5 países y pesos asignados, **When** el analista presiona "Recalcular", **Then** el sistema muestra el ranking ordenado de países y los semáforos asociados.
2. **Given** carga regulatoria alta en un país, **When** se realiza el cálculo, **Then** el sistema muestra una advertencia específica de exclusión o riesgo elevado, aunque el arancel sea bajo.

---

### User Story 2 - Visualización ejecutiva y alertas semáforo (Priority: P1)
Como gerente, quiero ver un dashboard simple con colores verde/amarillo/rojo y un gráfico comparativo para poder identificar rápidamente los mercados más recomendables.

**Why this priority**: La gerencia necesita decisiones rápidas sin interpretar datos crudos; el dashboard debe ser el "visto bueno técnico" antes de cerrar contratos.

**Independent Test**: Verificar que el dashboard muestre el estado semáforo correcto para cada país y que el gráfico de barras refleje el puntaje calculado.

**Acceptance Scenarios**:
1. **Given** un ranking calculado, **When** el gerente abre el dashboard, **Then** ve colores y un gráfico con la clasificación de mercados.
2. **Given** un país con riesgo alto por carga regulatoria, **When** el dashboard se actualiza, **Then** el país se marca en rojo y se muestra un texto explicativo.

---

### User Story 3 - Configuración de pesos y ajustes de estrategia (Priority: P2)
Como administrador, quiero poder ajustar manualmente los pesos de cada KPI para que los resultados reflejen la estrategia comercial vigente.

**Why this priority**: Los pesos pueden cambiar según contextos comerciales, por lo que se necesita flexibilidad para adaptar el scoring sin cambiar código.

**Independent Test**: Cambiar los valores de peso y verificar que el ranking de países se actualice de acuerdo con la nueva ponderación.

**Acceptance Scenarios**:
1. **Given** que el administrador modifica el peso de "Carga Regulatoria", **When** guarda los cambios, **Then** el puntaje total se recalcula con la nueva importancia y el ranking se actualiza.
2. **Given** un peso de KPI no válido, **When** el administrador intenta guardar, **Then** el sistema muestra un error de validación y no permite la operación.

---

### User Story 4 - Escenarios favorables, normales y desfavorables (Priority: P2)
Como decisor, quiero poder ver tres escenarios de resultado (favorable, normal, desfavorable) para cada país, basados en variaciones de los KPIs, de modo que el análisis represente la volatilidad del mercado.

**Why this priority**: La empresa opera en un sector volátil y necesita conocer la sensibilidad de cada destino ante fluctuaciones.

**Independent Test**: Evaluar que el sistema genere tres escenarios distintos para un país y muestre sus puntajes y semáforos.

**Acceptance Scenarios**:
1. **Given** datos base cargados, **When** el usuario selecciona "Ver escenarios", **Then** el sistema presenta los resultados para escenarios favorable, normal y desfavorable.
2. **Given** una variación adversa en un KPI crítico, **When** se calcula el escenario desfavorable, **Then** el resultado refleja el riesgo agregado y su color de alerta.

---

### User Story 5 - Actualización mensual y recalculo instantáneo (Priority: P3)
Como equipo de comercio exterior, quiero actualizar datos mensuales y recalcular el ranking con un botón para verificar si las conclusiones siguen vigentes tras eventos de mercado.

**Why this priority**: Permite mantener el análisis actualizado y volver a evaluar rápidamente frente a noticias internacionales o cambios de regulación.

**Independent Test**: Ingresar una nueva serie de datos y presionar recalcular, confirmando que el dashboard se actualiza sin recargar la página.

**Acceptance Scenarios**:
1. **Given** datos antiguos cargados, **When** se ingresan nuevos valores y se pulsa "Recalcular", **Then** el ranking se actualiza en pocos segundos.
2. **Given** un evento inesperado con cambio de valor, **When** el analista actualiza manualmente los datos, **Then** el sistema debe aceptar la actualización y reflejarla en el dashboard.

---

## Edge Cases

- Qué ocurre si se ingresan valores nulos o no numéricos en las variables de KPI.
- Cómo maneja el sistema la carga de más de 10 mercados si un usuario intenta exceder el límite.
- Qué pasa si los pesos de los 5 KPIs no suman 100%.
- Cómo se presenta el mensaje cuando un país no puede ser evaluado porque faltan datos críticos.
- Qué sucede si las fuentes externas no están disponibles y el analista necesita ingresar datos manuales.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema debe permitir a un analista administrativo cargar hasta 10 países simultáneamente para su evaluación.
- **FR-002**: El sistema debe permitir ingresar los valores numéricos de los 5 KPIs por país: Demanda del Mercado, Tendencia de Crecimiento, Precio de Mercado, Barreras Arancelarias y Barreras No Arancelarias / Carga Regulatoria.
- **FR-003**: El sistema debe permitir asignar un peso relativo a cada KPI, representado como porcentaje o valor normalizado.
- **FR-004**: El motor de cálculo debe multiplicar cada KPI por su peso y sumar los resultados para obtener un puntaje total por país.
- **FR-005**: El sistema debe generar un ranking ordenado de países según el puntaje total calculado.
- **FR-006**: El sistema debe mostrar un gráfico de barras con el ranking comparativo de mercados.
- **FR-007**: El dashboard debe clasificar cada país con un código de color tipo semáforo: verde, amarillo o rojo.
- **FR-008**: El sistema debe advertir o marcar como desfavorable un país cuya carga regulatoria supere un umbral configurable, incluso si sus aranceles son bajos.
- **FR-009**: El sistema debe permitir el recalculo instantáneo del ranking tras cualquier actualización de datos o pesos.
- **FR-010**: El sistema debe guardar el historial de datos cargados y permitir que los usuarios actualicen el análisis de forma mensual o a demanda.
- **FR-011**: El sistema debe contar con un módulo de ingreso de datos que sea intuitivo para analistas administrativos.
- **FR-012**: El sistema debe ofrecer un entorno accesible en la nube para permitir acceso desde distintas plantas y desde comercio internacional.
- **FR-013**: El sistema debe incluir la posibilidad de calcular y presentar tres escenarios por país: favorable, normal y desfavorable.
- **FR-014**: El sistema debe proporcionar una advertencia visual específica cuando la barrera no arancelaria exceda la capacidad de cumplimiento de la empresa.
- **FR-015**: El sistema debe permitir configurar límites y umbrales de riesgo para la carga regulatoria.
- **FR-016**: El sistema debe mostrar explicaciones breves de por qué cada país recibió su color de semáforo.

### Non-functional Requirements

- **NFR-001**: El sistema debe procesar el análisis y actualizar el dashboard en pocos segundos o pocos minutos.
- **NFR-002**: El motor de cálculo debe garantizar precisión del 100% en las operaciones matemáticas.
- **NFR-003**: El sistema debe ser escalable para evaluar y comparar entre 5 y 10 mercados al mismo tiempo sin degradación significativa.
- **NFR-004**: La interfaz debe ser altamente usable para analistas administrativos y para la gerencia.
- **NFR-005**: El dashboard debe priorizar visualización rápida y dinámica en lugar de mostrar únicamente números en bruto.
- **NFR-006**: El sistema debe ser mantenible y permitir añadir nuevos KPIs o países sin cambios estructurales importantes.
- **NFR-007**: El sistema debe estar diseñado para desplegarse en la nube.
- **NFR-008**: El sistema debe proporcionar trazabilidad de las decisiones y registrar la fuente de los datos cargados.
- **NFR-009**: El sistema debe soportar la capacidad de reordenar el ranking con un único botón de recalcular.

## Key Entities *(include if feature involves data)*

- **País**: Representa un mercado destino potencial. Atributos: nombre, código ISO, puntaje total, color de alerta, valores de KPIs, escenario calculado.
- **KPI**: Representa una variable de decisión crítica. Atributos: nombre, valor, peso, umbral de riesgo.
- **Escenario**: Representa una visión alternativa del resultado para un país. Atributos: tipo (favorable, normal, desfavorable), valores ajustados de KPI, puntaje resultado.
- **Configuración de pesos**: Representa los parámetros estratégicos de ponderación usados en el cálculo.
- **Alerta de riesgo**: Representa el estado semáforo y el motivo de la clasificación.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El sistema permite cargar y analizar hasta 10 países simultáneamente.
- **SC-002**: El dashboard actualiza el ranking y los colores semáforo en menos de 30 segundos tras recalcular.
- **SC-003**: El sistema detecta automáticamente y advierte cuando la carga regulatoria es demasiado alta, aun con aranceles bajos.
- **SC-004**: La gerencia puede interpretar el estado de cada país en el dashboard sin necesidad de revisar hojas de cálculo.
- **SC-005**: Los datos nuevos se pueden cargar de forma manual y el ranking se recalcula con un solo botón.
- **SC-006**: El sistema ofrece tres escenarios distintos por país (favorable, normal, desfavorable) y los muestra claramente.
- **SC-007**: El sistema reduce el tiempo de análisis comparado con el proceso manual actual, apuntando a menos de 2 minutos para un recálculo completo.

## Assumptions

- Los usuarios cargan los datos desde fuentes externas (Trade Map, MacMap) de forma manual al menos en la primera versión.
- El análisis inicial sólo necesita 5 KPIs, pero la arquitectura debe permitir extender KPIs en versiones futuras.
- El producto comenzará enfocado en pulpa de maracuyá (Posición Arancelaria 0811.90.00).
- No se requiere un motor de IA sofisticado en v1; el cálculo inicial puede ser una matriz de scoring basada en pesos.
- La autenticación y seguridad de acceso a la nube existirá en una segunda fase de implementación, si no se especifica en este requerimiento.
- El sistema tendrá disponible un mínimo de ancho de banda estable para actualizar el dashboard en pocos segundos.
- Los valores de peso se deben normalizar internamente si el usuario no ingresa un total de 100%.

## Definition of Done

- La especificación refleja todos los requerimientos funcionales y no funcionales descritos.
- El feature incluye validación de escenarios, ranking, recalculo, y dashboard semáforo.
- La solución propuesta cumple con la arquitectura en la nube y el uso de 5 KPIs críticos.
- Se han documentado las suposiciones y criterios de éxito.
