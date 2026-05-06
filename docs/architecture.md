# Arquitectura del proyecto

Resumen rápido
- Aplicación web Next.js (App Router) con API routes en `src/app/api`.
- Base de datos gestionada con Prisma (`prisma/schema.prisma`).
- UI con Tailwind CSS y componentes React en `src/components`.

Estructura principal

- `src/app/` — páginas y rutas (Next.js app router). Contiene `page.tsx`, `layout.tsx`, y carpetas por feature como `data-entry`, `scenarios`, y `api`.
- `src/components/` — componentes reutilizables: tablas, gráficos, editores.
- `src/lib/` — lógica de negocio y utilidades: `scoring.ts`, acceso a Prisma, mocks y tests.
- `src/types/` — tipos TypeScript compartidos (p.ej. `dss.ts`).
- `prisma/` — esquema Prisma y migraciones.
- `specs/` — especificaciones y planes del proyecto.

Flujo de datos

- El frontend solicita datos a las API routes (`src/app/api/*/route.ts`).
- Las API routes orquestan validación, lógica de negocio y acceso a datos mediante Prisma.
- La lógica compartida y funciones puras están en `src/lib/` para facilitar pruebas unitarias.

Decisiones clave

- Typescript en todo el stack para seguridad de tipos.
- Separación UI / lógica / persistencia para testabilidad y mantenibilidad.
- Uso de Tailwind para acelerar estilos y mantener consistencia.

Notas de escalabilidad

- Extraer servicios (microservicios o lambdas) si el tráfico o la carga de cálculo crece.
- Añadir caché (Redis) delante de consultas frecuentes si es necesario.
