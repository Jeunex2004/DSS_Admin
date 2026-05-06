# Uso y funcionamiento

Visión general
- La aplicación permite ingresar datos, ejecutar escenarios y obtener rankings/KPIs.

Flujos principales

1. Data entry
- Interfaz en `src/app/data-entry/page.tsx` para introducir o ajustar valores.

2. Cálculo y ranking
- Al enviar datos, se llaman API routes que usan `src/lib/scoring.ts` para calcular puntajes.
- Resultados se muestran en `src/components/RankingChart.tsx` y `CountryTable.tsx`.

3. Escenarios
- `src/app/scenarios` agrupa interfaces para crear/ejecutar comparativas.

Pruebas y validación
- Usa los tests en `src/lib/__tests__` como referencia de casos edge.
- Añadir tests unitarios para nuevas funciones de `scoring` y API routes.

Depuración
- Revisar logs de servidor y outputs de API routes.
- Para reproducir casos, usar `src/lib/mockData.ts`.
