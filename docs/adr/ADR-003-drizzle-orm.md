_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# ADR-003: Uso de Drizzle ORM para la Base de Datos

## Estado

Aceptado

## Contexto

El sistema requiere una solución de Object-Relational Mapping (ORM) para interactuar con la base de datos PostgreSQL. Esta solución debe ser ligera, tipada, y ofrecer un buen rendimiento, además de facilitar la gestión de esquemas y migraciones. Se evaluaron varias opciones, incluyendo Prisma, TypeORM y Drizzle ORM.

## Decisión

Se ha decidido utilizar **Drizzle ORM** para la interacción con la base de datos. Drizzle es un ORM moderno y sin esquemas (schema-less) que se enfoca en la seguridad de tipos y el rendimiento, aprovechando al máximo las capacidades de TypeScript y PostgreSQL.

## Consecuencias

*   **Positivas:**
    *   **Seguridad de Tipos:** Drizzle ofrece una seguridad de tipos excepcional, lo que reduce errores en tiempo de ejecución y mejora la experiencia de desarrollo con TypeScript.
    *   **Rendimiento:** Genera SQL puro y optimizado, lo que resulta en un rendimiento superior en comparación con ORMs más pesados.
    *   **Ligero:** Es un ORM minimalista que no añade una gran sobrecarga al proyecto.
    *   **Migraciones:** Proporciona herramientas para la generación y aplicación de migraciones de esquemas de base de datos.
    *   **Soporte PostgreSQL:** Excelente soporte para características específicas de PostgreSQL.

*   **Negativas:**
    *   **Curva de Aprendizaje:** Puede tener una curva de aprendizaje inicial para desarrolladores acostumbrados a ORMs más tradicionales como Prisma o TypeORM.
    *   **Ecosistema:** Aunque está creciendo rápidamente, su ecosistema es menos maduro que el de ORMs más establecidos.
    *   **Menos Abstracción:** Al generar SQL puro, requiere un mayor conocimiento de SQL por parte del desarrollador en comparación con ORMs que abstraen más la base de datos.
