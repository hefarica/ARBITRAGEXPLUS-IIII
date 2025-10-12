# rust-core

Este es el corazón del sistema, implementado en Rust para un rendimiento óptimo. Es responsable de los cálculos complejos, la lógica de arbitraje y la interacción de bajo nivel con la blockchain.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `DATABASE_URL`: URL de conexión a la base de datos PostgreSQL.
*   `REDIS_URL`: URL de conexión a Redis.
*   `RPC_URLS`: URLs de los nodos RPC para las cadenas a monitorear (separadas por comas).

## Ejecución

Para construir y ejecutar en producción:

```bash
cargo build --release
cargo run --release
```

## Pruebas

```bash
cargo test
```

