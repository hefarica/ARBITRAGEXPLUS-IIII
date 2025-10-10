# Instrucciones para la Configuración de Google Sheets

Este documento proporciona las instrucciones detalladas para configurar las listas desplegables y los triggers de Apps Script en tu hoja de cálculo de Google Sheets, como parte de la **Fase 2: Integración y configuración de Google Sheets como centro de control** del plan maestro.

## 1. Configuración de Listas Desplegables

Las listas desplegables se utilizan para asegurar que solo se seleccionen blockchains soportadas por los proveedores de RPC gratuitos (PublicNode y LlamaNodes).

### 1.1. Hoja "BLOCKCHAINS"

1.  Ve a la hoja `BLOCKCHAINS` de tu hoja de cálculo.
2.  Selecciona la celda o columna donde deseas tener la lista desplegable (por ejemplo, la columna `A` para el nombre de la blockchain).
3.  Ve a *Datos → Validación de datos*.
4.  En el cuadro de diálogo, selecciona:
    *   **Criterios**: *Lista a partir de un intervalo*.
    *   **Intervalo**: Selecciona el rango que contiene los nombres de las blockchains soportadas (por ejemplo, si tienes una hoja oculta llamada `RPCs` con los nombres de las blockchains, puedes usar `RPCs!A2:A`).
    *   **En datos no válidos**: *Rechazar la entrada*.
5.  Guarda los cambios.

## 2. Configuración de Triggers de Apps Script

Los triggers de Apps Script se utilizan para ejecutar funciones automáticamente en respuesta a eventos específicos (por ejemplo, cada 6 horas, cada 10 minutos, o cuando se edita una celda).

### 2.1. Acceder a los Triggers

1.  Abre tu hoja de cálculo de Google Sheets.
2.  Ve a *Extensiones → Apps Script*.
3.  En el editor de Apps Script, haz clic en el icono del reloj en el panel izquierdo (se llama "Activadores").

### 2.2. Crear los Triggers

Crea los siguientes tres triggers:

#### a) Trigger para `refreshPools` (cada 6 horas)

1.  Haz clic en el botón `+ Añadir activador`.
2.  Configura el trigger de la siguiente manera:
    *   **Función que se debe ejecutar**: `refreshPools`
    *   **Implementación que se debe ejecutar**: `Principal`
    *   **Selecciona la fuente del evento**: `Basado en tiempo`
    *   **Selecciona el tipo de activador basado en tiempo**: `Temporizador por horas`
    *   **Selecciona el intervalo de horas**: `Cada 6 horas`
3.  Guarda el trigger.

#### b) Trigger para `pushConfig` (cada 10 minutos)

1.  Haz clic en el botón `+ Añadir activador`.
2.  Configura el trigger de la siguiente manera:
    *   **Función que se debe ejecutar**: `pushConfig`
    *   **Implementación que se debe ejecutar**: `Principal`
    *   **Selecciona la fuente del evento**: `Basado en tiempo`
    *   **Selecciona el tipo de activador basado en tiempo**: `Temporizador por minutos`
    *   **Selecciona el intervalo de minutos**: `Cada 10 minutos`
3.  Guarda el trigger.

#### c) Trigger para `syncThresholds` (al editar)

1.  Haz clic en el botón `+ Añadir activador`.
2.  Configura el trigger de la siguiente manera:
    *   **Función que se debe ejecutar**: `syncThresholds`
    *   **Implementación que se debe ejecutar**: `Principal`
    *   **Selecciona la fuente del evento**: `De la hoja de cálculo`
    *   **Selecciona el tipo de evento**: `Al editarse`
3.  Guarda el trigger.

---

**Autor**: Manus AI

