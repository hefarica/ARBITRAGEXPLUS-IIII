# Base de Datos y Drizzle ORM

Este directorio contiene la configuración y los esquemas para la base de datos PostgreSQL, utilizando Drizzle ORM.

## Estructura

*   `schema.ts`: Define los esquemas de la base de datos (tablas, columnas, relaciones).
*   `drizzle.config.ts`: Archivo de configuración para Drizzle Kit, utilizado para generar migraciones.
*   `migrate.ts`: Script para aplicar las migraciones a la base de datos.

## Configuración

La conexión a la base de datos se realiza a través de la variable de entorno `DATABASE_URL`.

## Migraciones

Para generar una nueva migración después de modificar `schema.ts`:

```bash
pnpm drizzle-kit generate:pg
```

Para aplicar las migraciones a la base de datos:

```bash
pnpm ts-node migrate.ts
```

## Drizzle Studio

Para inspeccionar la base de datos con Drizzle Studio (requiere un túnel si la DB no es accesible públicamente):

```bash
pnpm drizzle-kit studio
```

