# sheets-sync

Este servicio es responsable de sincronizar datos entre Google Sheets y el sistema, actuando como fuente de verdad para la configuración y los parámetros operativos.

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables de entorno necesarias:

```bash
cp .env.example .env
```

Variables de entorno clave:

*   `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Correo electrónico de la cuenta de servicio de Google.
*   `GOOGLE_PRIVATE_KEY`: Clave privada de la cuenta de servicio de Google (codificada en base64 o ruta a archivo).
*   `GSHEET_ID`: ID de la hoja de cálculo de Google.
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

