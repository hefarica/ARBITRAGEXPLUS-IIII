_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# Guía de Contribución para ARBITRAGEXPLUS-IIII

¡Gracias por tu interés en contribuir a ARBITRAGEXPLUS-IIII! Para asegurar un proceso de desarrollo fluido y colaborativo, por favor, sigue estas directrices.

## 1. Configuración del Entorno

1.  **Clonar el Repositorio:**
    ```bash
    git clone https://github.com/hefarica/ARBITRAGEXPLUS-IIII.git
    cd ARBITRAGEXPLUS-IIII
    ```
2.  **Instalar Dependencias:**
    Este es un monorepo que utiliza `pnpm` para gestionar las dependencias. Asegúrate de tener `pnpm` instalado (`npm install -g pnpm`).
    ```bash
    pnpm install
    ```
3.  **Configuración de Variables de Entorno:**
    Cada servicio tiene un archivo `.env.example`. Copia este archivo a `.env` y rellena las variables necesarias.
    ```bash
    cp services/pyth-signal-watcher/.env.example services/pyth-signal-watcher/.env
    # Repite para otros servicios como api-server, executor-ts, sheets-sync, ts-motor, rust-core
    ```

## 2. Flujo de Trabajo (Branching)

Utilizamos un flujo de trabajo basado en `git-flow` o `GitHub Flow` para características y correcciones de errores.

1.  **Crea una Rama de Característica/Corrección:**
    ```bash
    git checkout -b feature/nombre-de-tu-caracteristica develop
    # o git checkout -b fix/descripcion-del-bug main
    ```
2.  **Realiza tus Cambios:** Implementa tus características o correcciones.
3.  **Realiza Commits:** Escribe mensajes de commit claros y descriptivos.
    ```bash
    git commit -m "feat: Añadir nueva funcionalidad X" # o "fix: Corregir bug Y"
    ```
4.  **Envía tus Cambios:**
    ```bash
    git push origin feature/nombre-de-tu-caracteristica
    ```
5.  **Abre un Pull Request (PR):** Abre un PR a la rama `develop` (o `main` para correcciones urgentes). Asegúrate de que pase todas las pruebas de CI/CD.

## 3. Estilo de Código y Linting

Nos adherimos a un estilo de código consistente. Asegúrate de que tu código cumpla con las reglas de linting y formato.

```bash
# Para TypeScript/JavaScript
pnpm lint
pnpm format

# Para Rust
cargo clippy
cargo fmt
```

## 4. Ejecución de Pruebas

Antes de enviar un PR, asegúrate de que todas las pruebas pasen.

```bash
# Ejecutar todas las pruebas (unitarias, integración, e2e)
pnpm test

# O pruebas específicas por servicio
cd services/nombre-del-servicio
pnpm test

# Para Rust
cd rust-core
cargo test
```

## 5. CODEOWNERS

Este repositorio utiliza un archivo `CODEOWNERS` para definir los responsables de cada área. Asegúrate de que tus cambios sean revisados por los CODEOWNERS pertinentes.

## 6. Reporte de Bugs y Solicitudes de Características

Si encuentras un bug o tienes una idea para una nueva característica, por favor, abre un issue en GitHub con una descripción detallada.
