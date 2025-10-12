# pyth-signal-watcher

Este servicio es responsable de monitorear las señales de precios de Pyth Network y reenviarlas a otros componentes del sistema para su procesamiento.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `PYTH_RPC_URL`: URL del nodo RPC para Pyth Network.
*   `PYTH_PROGRAM_ID`: ID del programa Pyth.
*   `REDIS_URL`: URL de conexión a Redis.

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

