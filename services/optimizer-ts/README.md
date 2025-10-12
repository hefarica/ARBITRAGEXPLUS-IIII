# optimizer-ts

Este servicio TypeScript es responsable de optimizar las rutas de arbitraje, utilizando algoritmos para encontrar las secuencias de intercambio más rentables a través de diferentes DEXs y cadenas.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `REDIS_URL`: URL de conexión a Redis para datos de pools y DEXs.
*   `RPC_URLS`: URLs de los nodos RPC para las cadenas a monitorear (separadas por comas).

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

