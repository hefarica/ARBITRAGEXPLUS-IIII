# Configuración Manual de Google Apps Script para ARBITRAGEXPLUS-IIII

Este documento detalla los pasos manuales necesarios para configurar Google Apps Script, que actúa como el puente entre Google Sheets y los servicios backend de ARBITRAGEXPLUS-IIII. Esta configuración es crucial para la correcta operación del sistema, permitiendo la sincronización de configuraciones y la actualización de datos.

## 1. Acceder a Google Apps Script

1.  Abre tu hoja de cálculo de Google Sheets de ARBITRAGEXPLUS-IIII.
2.  Ve a `Extensiones` > `Apps Script`.
3.  Esto abrirá el editor de Google Apps Script en una nueva pestaña del navegador.

## 2. Configurar las Propiedades del Script

Las propiedades del script son variables de entorno que tu código de Apps Script utilizará para interactuar con el resto del sistema. Deben configurarse manualmente para garantizar la seguridad y flexibilidad.

1.  En el editor de Apps Script, en el panel izquierdo, haz clic en el icono de `Engranaje` (Configuración del proyecto).
2.  Desplázate hacia abajo hasta la sección `Propiedades del script`.
3.  Haz clic en `Añadir propiedad de script`.
4.  Añade las siguientes propiedades, asegurándote de que los valores coincidan con tu despliegue:

    | Propiedad         | Descripción                                                                                             | Valor de Ejemplo                                  |
    | :---------------- | :------------------------------------------------------------------------------------------------------ | :------------------------------------------------ | 
    | `SPREADSHEET_ID`  | El ID único de tu hoja de cálculo de Google Sheets. Se encuentra en la URL de la hoja de cálculo.       | `1ABC2DEF3GHI4JKL5MNO6PQR7STU8VWX9YZ`              |
    | `BACKEND_URL`     | La URL base de tu servicio API backend (BFF) de ARBITRAGEXPLUS-IIII.                                   | `https://your-backend-service.render.com`         |
    | `API_KEY`         | La clave API para autenticar las solicitudes del Apps Script al servicio backend.                       | `your_secure_api_key_here`                        |

5.  Haz clic en `Guardar propiedades`.

## 3. Configurar los Activadores (Triggers)

Los activadores permiten que ciertas funciones de Apps Script se ejecuten automáticamente en respuesta a eventos específicos o en intervalos de tiempo programados. Para ARBITRAGEXPLUS-IIII, necesitamos activadores para `pushConfig` y `refreshPools`.

1.  En el editor de Apps Script, en el panel izquierdo, haz clic en el icono de `Reloj` (Activadores).
2.  Haz clic en `Añadir activador` en la esquina inferior derecha.

### 3.1. Activador para `pushConfig`

Este activador se encargará de enviar la configuración de la hoja de cálculo al servicio backend cuando se realicen cambios.

1.  Configura el nuevo activador con los siguientes parámetros:
    *   **Elegir qué función se debe ejecutar:** `pushConfig`
    *   **Elegir qué implementación se debe ejecutar:** `Head` (por defecto)
    *   **Seleccionar el origen del evento:** `Desde la hoja de cálculo`
    *   **Seleccionar el tipo de evento:** `Al cambiar`
    *   **Configuración de notificación de fallos:** `Notificarme inmediatamente` (recomendado)
2.  Haz clic en `Guardar`.

### 3.2. Activador para `refreshPools`

Este activador se encargará de solicitar al servicio backend la actualización de los datos de los pools de liquidez a intervalos regulares.

1.  Configura un nuevo activador con los siguientes parámetros:
    *   **Elegir qué función se debe ejecutar:** `refreshPools`
    *   **Elegir qué implementación se debe ejecutar:** `Head` (por defecto)
    *   **Seleccionar el origen del evento:** `Basado en el tiempo`
    *   **Seleccionar el tipo de evento basado en el tiempo:** `Temporizador de minutos` (o el intervalo deseado, por ejemplo, `Temporizador de horas`)
    *   **Seleccionar el intervalo de tiempo (minutos):** `Cada 5 minutos` (o el intervalo que consideres apropiado para la frecuencia de actualización de pools)
    *   **Configuración de notificación de fallos:** `Notificarme inmediatamente` (recomendado)
2.  Haz clic en `Guardar`.

Una vez configurados estos activadores y propiedades, tu Google Apps Script estará listo para interactuar con los servicios backend de ARBITRAGEXPLUS-IIII, facilitando la gestión y el monitoreo de tu sistema de arbitraje.
