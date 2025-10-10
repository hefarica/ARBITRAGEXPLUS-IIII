# Documentación de Implementación: ARBITRAGEXPLUS-IIII

## 1. Resumen del Proyecto

ARBITRAGEXPLUS-IIII es un bot de arbitraje de criptomonedas diseñado para identificar y ejecutar oportunidades de arbitraje entre diferentes exchanges descentralizados (DEXs) y feeds de precios de Pyth Network. El sistema se compone de varios servicios que trabajan en conjunto para monitorear precios, gestionar la configuración y, eventualmente, ejecutar operaciones.

## 2. Arquitectura del Sistema

El sistema se organiza como un monorepo que contiene los siguientes componentes principales:

- **`services/pyth-signal-watcher`**: Este servicio monitorea los precios de los activos en los DEXs y los compara con los precios de referencia de Pyth Network para identificar oportunidades de arbitraje.
- **`services/sheets-sync`**: Este servicio se encarga de sincronizar la configuración del bot (cadenas, rutas, etc.) con una hoja de cálculo de Google Sheets, permitiendo una gestión centralizada y flexible de los parámetros.
- **`shared`**: Un módulo compartido que contiene código común utilizado por los demás servicios, como el cliente de Google Sheets y las definiciones de tipos de configuración.
- **`config`**: Contiene la lógica para cargar la configuración desde Google Sheets.

## 3. Configuración del Entorno

### 3.1. Prerrequisitos

- Node.js (v22.13.0 o superior)
- pnpm (v9.0.0 o superior)

### 3.2. Instalación de Dependencias

Clone el repositorio y, en el directorio raíz, ejecute el siguiente comando para instalar todas las dependencias:

```bash
pnpm install
```

### 3.3. Configuración de Variables de Entorno

Cree un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```
SPREADSHEET_ID=<ID_DE_TU_HOJA_DE_CÁLCULO_DE_GOOGLE>
GOOGLE_SERVICE_ACCOUNT_EMAIL=<EMAIL_DE_LA_CUENTA_DE_SERVICIO_DE_GOOGLE>
GOOGLE_APPLICATION_CREDENTIALS=<RUTA_AL_ARCHIVO_JSON_DE_CREDENCIALES_DE_LA_CUENTA_DE_SERVICIO>
SHEET_REFRESH_INTERVAL_MS=300000
PYTH_HERMES_ENDPOINT=https://hermes.pyth.network
```

### 3.4. Configuración de Google Sheets

1.  Cree una hoja de cálculo de Google Sheets.
2.  Cree una cuenta de servicio de Google Cloud con permisos para editar la hoja de cálculo.
3.  Comparta la hoja de cálculo con el correo electrónico de la cuenta de servicio como **Editor**.
4.  Descargue el archivo JSON de credenciales de la cuenta de servicio y colóquelo en la ruta especificada en la variable de entorno `GOOGLE_APPLICATION_CREDENTIALS`.

## 4. Ejecución de los Servicios

### 4.1. `pyth-signal-watcher`

Para ejecutar el servicio de monitoreo de señales de Pyth, navegue al directorio del servicio y ejecute el siguiente comando:

```bash
cd services/pyth-signal-watcher
pnpm run start
```

### 4.2. `sheets-sync`

Para ejecutar el servicio de sincronización con Google Sheets, navegue al directorio del servicio y ejecute el siguiente comando:

```bash
cd services/sheets-sync
pnpm run start
```

## 5. Flujo de Trabajo

1.  El servicio `sheets-sync` se ejecuta para escribir la configuración inicial de cadenas y rutas en la hoja de cálculo de Google Sheets.
2.  El servicio `pyth-signal-watcher` se inicia y carga la configuración de cadenas y rutas desde la hoja de cálculo de Google Sheets.
3.  `pyth-signal-watcher` comienza a monitorear los precios de los activos en los DEXs configurados y los compara con los precios de referencia de Pyth Network.
4.  Cuando se identifica una oportunidad de arbitraje que supera el umbral configurado, se muestra un mensaje en la consola.

## 6. Próximos Pasos

- Implementar la lógica de ejecución de operaciones para actuar sobre las oportunidades de arbitraje identificadas.
- Añadir más DEXs y pares de activos a la configuración.
- Mejorar la gestión de errores y la resiliencia de los servicios.
- Desarrollar un panel de control para visualizar las operaciones y el rendimiento del bot.

