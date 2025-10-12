# PANEL_ESTADO — Especificación

## Objetivo
Mapa de flujo con celdas de estado (solo lectura):
- ACTIVO (Verde), DETENIDO (Rojo), EN PAUSA (Amarillo), ADVERTENCIA (Amarillo), POR FAVOR REVISAR (Rojo claro)

## Bloques (celdas sugeridas)
- BFF: B3
- Redis: B5
- Rust Engine: B7
- TS Executor: B9
- Python Collector: B11
- Google Sheets API: B13
- Telegram Alerts: B15
- RPC Checker: B17
- Pyth Feed: B19
- Subgraphs: B21
- DB (PostgreSQL): B23

## Reglas (ejemplo de fórmula)
- En celda C3 (BFF status text), fórmula:
  =IF(A3="OK","ACTIVO",IF(A3="WARN","ADVERTENCIA",IF(A3="PAUSE","EN PAUSA","DETENIDO")))
- Formato condicional por texto (C3, C5, ...):
  - "ACTIVO" → Relleno #C6EFCE
  - "ADVERTENCIA" / "EN PAUSA" → #FFEB9C
  - "DETENIDO" / "POR FAVOR REVISAR" → #FFC7CE

## Actualización
El BFF expone `/health`, el Python Collector escribe valores crudos (OK/WARN/FAIL)
en `11_DASH_EXPORT`, y fórmulas en PANEL_ESTADO traducen a estados y colores.
