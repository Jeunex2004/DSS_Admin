# Instalación y puesta en marcha

Requisitos
- Node.js 18+ (recomendado 18/20).
- npm o pnpm.
- Base de datos compatible con Prisma (p.ej. PostgreSQL, SQLite para desarrollo).

Variables de entorno mínimas
- `DATABASE_URL` — cadena de conexión a la base de datos.
- (opcional) `NEXT_PUBLIC_...` para variables expuestas al cliente.

Pasos locales

1. Clonar el repositorio y moverse al directorio:

```bash
cd D:\UNI\programacion\GUILDA\DSS_Admin
npm install
```

2. Configurar `.env` con `DATABASE_URL`.

3. Ejecutar migraciones Prisma (desarrollo):

```bash
npx prisma migrate dev --name init
```

4. Ejecutar en modo desarrollo:

```bash
npm run dev
```

Construir para producción

```bash
npm run build
npm start
```

Tests

```bash
npm test
```

Notas
- Si usas SQLite en desarrollo, `DATABASE_URL` puede ser `file:./dev.db`.
- Asegúrate de crear backups antes de aplicar migraciones en producción.
