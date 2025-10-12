# executor-ts

Este servicio TypeScript es responsable de ejecutar las rutas de arbitraje identificadas por el motor Rust. Interactúa con los contratos inteligentes en la blockchain para realizar las transacciones.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `RPC_URL`: URL del nodo RPC para la blockchain objetivo.
*   `PRIVATE_KEY`: Clave privada de la cuenta que ejecutará las transacciones.
*   `REDIS_URL`: URL de conexión a Redis para la cola de ejecución.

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

