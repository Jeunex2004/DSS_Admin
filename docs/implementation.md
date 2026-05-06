# Métodos de implementación

Convenciones de código
- Estilo: TypeScript estricto; usa tipos en `src/types`.
- Componentes: dividir en componentes pequeños y probables de testear.
- Tests: Jest para lógica de negocio y utilidades en `src/lib/__tests__`.

Lógica de negocio
- `src/lib/scoring.ts` contiene las funciones para cálculo de KPIs y puntajes. Mantener funciones puras y testables.
- Normalizar entradas en las API antes de procesar (validación y sanitización).

Acceso a datos
- Usar Prisma (instancia centralizada en `src/lib/prisma.ts`).
- Mantener transacciones cuando haya operaciones múltiples sobre modelos.

Despliegue y CI
- Ejecutar tests y linters en CI antes de merge.
- Generar migraciones Prisma con CI controlado y revisado.

Buenas prácticas
- No mezclar lógica UI con lógica de negocio en componentes.
- Documentar funciones complejas en `src/lib` con TSDoc.
