# ts-motor

Este servicio TypeScript actúa como el orquestador principal, conectando el motor Rust con los servicios TypeScript y el BFF. Es responsable de la comunicación en tiempo real y la coordinación de las operaciones.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `REDIS_URL`: URL de conexión a Redis para la comunicación entre servicios.
*   `RUST_ENGINE_WS_URL`: URL del WebSocket del motor Rust.
*   `API_SERVER_WS_URL`: URL del WebSocket del API Server (BFF).

## Ejecución

Para iniciar el servicio en modo desarrollo:

```bash
pnpm dev
```

Para construir y ejecutar en producción:

```bash
pnpm build
pnpm start
```

## Pruebas

```bash
pnpm test
```

