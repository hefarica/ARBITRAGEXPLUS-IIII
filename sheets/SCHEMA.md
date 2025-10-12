# Sheets — Esquema y Rangos

## Pestañas
- 00_README
- 01_BLOCKCHAINS (input)
- 02_ASSETS (input/auto)
- 03_DEXES_AUTODETECT (auto)
- 04_POOLS_RECOMENDADOS (auto)
- 05_PARAMETROS (input)
- 06_ESTRATEGIA (cálculos)
- 07_RUTAS_AUTOGENERADAS (auto)
- 08_EXEC_QUEUE (auto)
- 09_EJECUCIONES (auto)
- 10_ALERTAS (auto)
- 11_DASH_EXPORT (auto, para Looker)
- 70_VALIDATION (auto)
- 90_PUBLISH_LOGS (auto)
- PANEL_ESTADO (solo lectura, bloqueado)

## Rangos nombrados (ejemplos)
- RNG_BLOCKCHAINS = 01_BLOCKCHAINS!A2:G
- RNG_DEXES = 03_DEXES_AUTODETECT!A2:I
- RNG_POOLS = 04_POOLS_RECOMENDADOS!A2:J
- RNG_PARAM = 05_PARAMETROS!A2:B
- RNG_RUTAS = 07_RUTAS_AUTOGENERADAS!A2:K
- RNG_STATE_PANEL = PANEL_ESTADO!A1:Z50

## Codificación de colores
- **Azul claro**: input humano
- **Gris claro**: auto (motor)
- **Blanco**: encabezados
- **Semáforos (PANEL_ESTADO)**:
  - Verde (ACTIVO) = #C6EFCE
  - Amarillo (ADVERTENCIA/PAUSA) = #FFEB9C
  - Rojo (DETENIDO/REVISAR) = #FFC7CE

## Validación
- 70_VALIDATION recibe JSONs de BFF/Python y marca PASS/FAIL
- Fórmulas de consistencia (direcciones, decimales, RPC responsive, etc.)
