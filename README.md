# DSS_Admin

Breve descripción

Proyecto Next.js para gestión, cálculo y visualización de KPIs y rankings por país.

Documentación

- Arquitectura: `docs/architecture.md`
- Implementación: `docs/implementation.md`
- Instalación: `docs/installation.md`
- Uso: `docs/usage.md`

Primeros pasos rápidos

```bash
cd D:\UNI\programacion\GUILDA\DSS_Admin
npm install
cp .env.example .env # editar DATABASE_URL
npx prisma migrate dev --name init
npm run dev
```

Dónde mirar

- Páginas y rutas: `src/app/`
- Componentes UI: `src/components/`
- Lógica: `src/lib/`
- Tipos: `src/types/`

Contribuir

Por favor, abre issues y PRs con descripciones claras. Ejecuta tests localmente antes de mandar PRs.
