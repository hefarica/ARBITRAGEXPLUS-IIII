 y los logs del BFF.

## sheets-018: Sync Thresholds

**Descripción:** Crear un menú en Google Sheets para sincronizar los umbrales y parámetros de la hoja con el BFF/Redis.

**Prioridad:** P1

**Criterios de Aceptación (CA):**
- Un nuevo menú `ArbitrageX+` aparece en la barra de menú de Google Sheets.
- Al seleccionar `Sync Thresholds` del menú, el BFF/Redis actualiza sus valores de configuración.
- Los valores de configuración en el BFF/Redis coinciden con los de la hoja de cálculo.

**Evidencia/Validación (EV):**
- El endpoint `GET /config` del BFF devuelve los mismos valores que están en la hoja de cálculo.

**Pasos para la implementación (manual en Google Apps Script):**

1.  **Abrir Google Apps Script:** En la hoja de cálculo de Google Sheets, ir a `Extensiones > Apps Script`.
2.  **Añadir función de sincronización:** Añadir una función similar a `pushConfig()` que realice una solicitud POST a un endpoint del BFF (ej. `/config/sync-thresholds`) que se encargue de actualizar los valores en Redis/DB.
3.  **Configurar URL del BFF y API Key:** Asegurarse de que la URL del BFF y la API Key estén configuradas de forma segura.
4.  **Guardar y actualizar:** Guardar el proyecto de Apps Script. Recargar la hoja de cálculo para que aparezca el nuevo menú.
5.  **Probar:** Hacer clic en `ArbitrageX+ > Sync Thresholds` y verificar los valores con `GET /config`.
