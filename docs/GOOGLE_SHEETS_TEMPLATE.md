# Plantilla Completa de Google Sheets para ARBITRAGEXPLUS-IIII

Este documento describe la estructura completa de Google Sheets como el "cerebro" del sistema ARBITRAGEXPLUS-IIII, incluyendo 12 paneles de monitoreo y 19 hojas de datos/configuración.

## Convenciones Visuales

- **Azul claro** = **Input humano** (editable por el usuario)
- **Gris claro** = **Automático** (escrito por motor o BFF, solo lectura)
- **Sin color** = Títulos/encabezados
- **Bloqueado** = Paneles/estado (solo lectura, protegidos)

## Estructura de Hojas

### PANELES (Bloqueados, solo monitoreo/operación)

#### 1. `00_HOME`
**Propósito:** Portada, enlaces, últimas acciones

**Contenido:**
- Título del proyecto
- Enlaces a documentación
- Instrucciones de uso
- Última actualización
- Estado general del sistema

---

#### 2. `01_STATUS_PANEL`
**Propósito:** Mapa de flujo del sistema (estados en vivo, celdas semaforizadas)

**Estructura:**
| Celda | Componente | Estado | Heartbeat |
|-------|------------|--------|-----------|
| B3, B5, B6 | SHEETS | ACTIVO/EN PAUSA/ADVERTENCIA/POR FAVOR REVISAR/DETENIDO | Timestamp |
| D3, D5, D6 | GAS (Apps Script) | ... | Timestamp |
| F3, F5, F6 | BFF | ... | Timestamp |
| H3, H5, H6 | REDIS | ... | Timestamp |
| J3, J5, J6 | RUST | ... | Timestamp |
| L3, L5, L6 | TS EXEC | ... | Timestamp |
| N3, N5, N6 | PYTHON | ... | Timestamp |
| P3, P5, P6 | CHAIN | ... | Timestamp |

**Formato Condicional:**
- `ACTIVO` → verde (#00C853)
- `EN PAUSA` → naranja (#FB8C00)
- `ADVERTENCIA` → amarillo (#FFD600)
- `POR FAVOR REVISAR` → morado (#8E24AA)
- `DETENIDO` → rojo (#D50000)

**Fórmula de Ejemplo:**
```
=ARB_GET_STATUS()
```

---

#### 3. `02_OPERATIONS`
**Propósito:** Ganancia, fill-rate, Sharpe, latencias, TVL monitor

**Columnas:**
- Ganancia Total (USD)
- Ganancia 24h (USD)
- Ganancia 7d (USD)
- Fill Rate (%)
- Sharpe Ratio Promedio
- Latencia Promedio (ms)
- TVL Total Monitoreado (USD)
- Número de Rutas Activas
- Número de Ejecuciones Exitosas
- Número de Ejecuciones Fallidas

---

#### 4. `03_OPPORTUNITIES`
**Propósito:** Top rutas (score/Sharpe/dG/dL/ROI Neto/GAP)

**Columnas:**
- RutaID
- Path
- Hops
- Chains
- DEXes
- Gap %
- ROI Neto %
- Sharpe
- dG/dL
- Fill Prob %
- Priority
- Estado

**Fórmula de Ejemplo:**
```
=ARB_GET_ROUTES()
```

---

#### 5. `04_ALERTS_BOARD`
**Propósito:** Alertas en tiempo real (volatilidad, rug, RPC, Pyth)

**Columnas:**
- Timestamp (ISO)
- Severity (Crítico/Alto/Medio/Bajo)
- Source (servicio origen)
- Message
- Action (acción sugerida)

**Fórmula de Ejemplo:**
```
=ARB_GET_ALERTS()
```

---

#### 6. `05_ENGINE_HEALTH`
**Propósito:** Heartbeats (BFF/Rust/TS/Python), colas, uso CPU/RAM

**Columnas:**
- Service Name
- Heartbeat Timestamp
- CPU Usage (%)
- RAM Usage (MB)
- Queue Size
- Status

---

#### 7. `06_EXECUTIONS_LIVE`
**Propósito:** Últimos trades (hashes, costos, neto, slippage real)

**Columnas:**
- ID_Transacción
- Ruta_ID
- Timestamp
- Monto_Entrada (USD)
- Monto_Salida (USD)
- Ganancia_Estimada (USD)
- Ganancia_Real (USD)
- Hash_Transacción
- Gas_Cost (USD)
- Slippage_Real (%)
- Estado (Success/Failed/Pending)

---

#### 8. `07_RPC_LATENCY`
**Propósito:** Matriz de latencias por red/RPC (PublicNode/LlamaNodes)

**Columnas:**
- Chain ID
- Chain Name
- Provider (PublicNode/LlamaNodes)
- Region (ohio/virginia/saopaulo)
- Latency (ms)
- Status (ACTIVO/DETENIDO)

**Fórmula de Ejemplo:**
```
=ARB_GET_RPC_LATENCY()
```

---

#### 9. `08_STABLE_MONITOR`
**Propósito:** Paridades (USDC/USDT/DAI) por cadena (% desvío)

**Columnas:**
- Stablecoin
- Chain
- Precio Esperado (USD)
- Precio Actual (USD)
- Desviación (%)
- Alerta (OK/Alta/Crítica)

---

#### 10. `09_PYTH_VERIFICATIONS`
**Propósito:** Últimas verificaciones on-chain (feed, confid/timeliness)

**Columnas:**
- Symbol
- Feed ID
- Price
- Confidence
- Staleness (sec)
- OK (TRUE/FALSE)

**Fórmula de Ejemplo:**
```
=ARB_GET_PYTH("ETH/USD")
```

---

#### 11. `10_DATA_FEEDS`
**Propósito:** Visor de arrays crudos (solo lectura)

**Contenido:**
- Arrays de datos crudos de DeFiLlama
- Arrays de datos de Subgraphs
- Arrays de datos de Pyth
- Arrays de datos de RPC health checks

---

#### 12. `11_DASH_EXPORT`
**Propósito:** Vistas listas para Looker Studio/Power BI (tablas limpias)

**Contenido:**
- Tablas normalizadas para BI
- Métricas agregadas
- Datos históricos resumidos

---

### DATOS / CONFIGURACIÓN (Editables y Automáticos)

#### 13. `20_BLOCKCHAINS` (Input + auto validación)

**Columnas:**
| Col | Campo | Tipo | Descripción |
|-----|-------|------|-------------|
| A | chain_id | Azul | ID de la cadena (validado contra chainlist) |
| B | name | Azul | Nombre de la blockchain |
| C | activo? | Azul | Checkbox |
| D | rpc_primary | Azul | URL RPC primaria (PublicNode/LlamaNodes) |
| E | rpc_backup | Azul | URL RPC de respaldo |
| F | region_preferida | Azul | Enum: ohio, virginia, saopaulo, etc. |
| G | pyth_support | Gris | Soporte de Pyth (auto-calculado) |
| H | latency_ms | Gris | Latencia (auto desde 07_RPC_LATENCY) |
| I | status | Gris | Estado (ACTIVO/DETENIDO) |

---

#### 14. `21_DEX_CANDIDATES_RAW` (Auto, arrays desde DeFiLlama/Subgraphs)

**Columnas:**
- Chain ID
- DEX Name
- Router Address
- Factory Address
- TVL (USD)
- Volume 24h (USD)
- Confidence (%)
- Activo?

---

#### 15. `22_DEX_FILTERED` (Auto, filtros por TVL/volumen/confianza)

**Columnas:**
- Chain ID
- DEX Name
- Router
- Factory
- TVL (USD) - filtrado > min_tvl
- Volume 24h (USD) - filtrado > min_vol
- Confidence (%) - heurístico Python
- Activo?

---

#### 16. `23_ASSETS_RAW` (Auto, arrays tokenlists/DeFiLlama)

**Columnas:**
- Chain ID
- Symbol
- Address
- Decimals
- TVL (USD)
- Volume 24h (USD)
- Stablecoin?
- Rug Score

---

#### 17. `24_ASSETS_OPTIMOS` (Auto, heurísticas + scoring anti-rug)

**Columnas:**
- Chain ID
- Symbol
- Address
- Decimals
- TVL (USD)
- Volume 24h (USD)
- Stablecoin?
- Rug Score (0-100)
- Operable? (TRUE/FALSE)

---

#### 18. `25_POOLS_RAW` (Auto, WS/Subgraphs)

**Columnas:**
- Pool Address
- Chain ID
- DEX Name
- Token 0
- Token 1
- Fee Tier
- Liquidity (USD)
- Volume 7h (USD)
- Volume 24h (USD)
- Risk Level

---

#### 19. `26_POOLS_RECOMENDADOS` (Auto, pools "operables")

**Columnas:**
- Pool Address
- Chain ID
- DEX Name
- Token 0
- Token 1
- Fee
- Liquidity (USD) - filtrado > min_liq
- Volume 7h (USD) - filtrado > min_vol7h
- Risk Level (Bajo/Medio/Alto)
- Operable? (TRUE/FALSE)

---

#### 20. `27_PARAMS_ARBITRAJE` (Input: gaps, slippage, gas caps, límites préstamo)

**Parámetros Globales:**
- min_tvl
- min_vol
- min_liq
- min_vol7h
- gapA_vs_oracle_pct
- gapB_vs_oracle_pct
- gap_total_min_pct
- slippage_max
- gas_cap_usd
- loan_amount_min_usd
- loan_amount_max_usd
- confidence_min_pct
- max_latency_ms
- max_staleness_sec

**Pesos de Score:**
- w_sharpe
- w_dgdl
- w_liquidez
- w_fillProb
- w_risk

**Estrategia:**
- enable_interchain (TRUE/FALSE)
- enable_3legs (TRUE/FALSE)
- cooldown_sec
- max_concurrent_routes
- kill_switch (TRUE/FALSE)

---

#### 21. `28_STRATEGY_RULES` (Input: reglas de habilitación/pausa/pesos de score)

**Columnas:**
- Rule Name
- Condition
- Action
- Priority
- Enabled?

---

#### 22. `29_PYTH_FEEDS` (Input + auto: feed IDs, conf thresh, staleness)

**Columnas:**
| Col | Campo | Tipo | Descripción |
|-----|-------|------|-------------|
| A | symbol | Azul | Ej: ETH/USD, WBNB/USD |
| B | feed_id | Azul | ID oficial de Pyth |
| C | conf_max | Azul | Umbral de confianza |
| D | staleness_max | Azul | Segundos |
| E | last_price | Gris | Auto vía Python/BFF |
| F | last_conf | Gris | Auto vía Python/BFF |
| G | last_ts | Gris | Auto vía Python/BFF |

---

#### 23. `30_ROUTE_AUTOGEN` (Auto: rutas 2–3 legs, intra/inter-chain)

**Columnas:**
| Col | Campo | Tipo | Descripción |
|-----|-------|------|-------------|
| A | route_id | Gris | Auto-generado (R1, R2, ...) |
| B | path | Gris | Armado automático base/quote |
| C | hops | Gris | 2 o 3 |
| D | chains | Gris | Lista de cadenas |
| E | dexes | Gris | Lista de DEXs |
| F | gap_pct | Gris | Cálculo Python (DEX vs Pyth) |
| G | roi_neto_pct | Gris | gap - slippage - gas_cost |
| H | sharpe | Gris | Calculado por Rust |
| I | dG/dL | Gris | Calculado por Rust |
| J | fill_prob_pct | Gris | Python (histórico) |
| K | priority | Gris | Score ponderado |
| L | estado | Gris | ARMADO/PAUSA/COOLDOWN |

---

#### 24. `31_ROUTE_FINAL` (Auto: rutas armadas post validación)

**Descripción:**
Subconjunto de `30_ROUTE_AUTOGEN` post `40_VALIDATION` y `41_GUARDRAILS`.
Es la **única** hoja que se exporta a `60_CONFIG_EXPORT` → BFF/Rust/TS.

**Columnas:** (Mismas que `30_ROUTE_AUTOGEN`)

---

#### 25. `40_VALIDATION` (Auto: checks cruzados, errores de configuración)

**Columnas:**
- Check Name
- Status (PASS/FAIL)
- Message
- Severity
- Timestamp

---

#### 26. `41_GUARDRAILS` (Input: reglas duras, kill-switch)

**Columnas:**
- Guardrail Name
- Condition
- Action
- Enabled?
- Last Triggered

---

#### 27. `50_EXEC_LOG` (Auto: ejecuciones storicizadas)

**Columnas:**
- ID_Log
- Nivel (INFO/WARN/ERROR)
- Mensaje
- Servicio_Origen
- Timestamp

---

#### 28. `51_ERRORS_LOG` (Auto: errores críticos y warnings)

**Columnas:**
- ID_Error
- Severity (Crítico/Alto/Medio/Bajo)
- Message
- Service
- Stack Trace
- Timestamp

---

#### 29. `60_CONFIG_EXPORT` (Auto: JSON plano consumible por BFF/Rust/TS)

**Formato:**
| Col A | Col B |
|-------|-------|
| key | value |

**Ejemplo:**
```
min_tvl | 100000000
min_vol | 50000000
gap_total_min_pct | 0.3
...
```

---

#### 30. `70_LOOKER_DATA` (Auto: tablas rectificadas para BI)

**Contenido:**
- Tablas normalizadas para Looker Studio
- Datos históricos agregados
- Métricas calculadas

---

#### 31. `90_PUBLISH_LOGS` (Auto: auditoría de envíos/acks)

**Columnas:**
- Publish ID
- Action (Push Config/Refresh Pools/Sync Thresholds)
- Timestamp
- Status (Success/Failed)
- Message

---

## Rangos Nombrados

Los siguientes rangos nombrados se crean automáticamente con la función `buildNamedRanges()` de Apps Script:

- `NR_ROUTES_FINAL` → `31_ROUTE_FINAL!A1:L2000`
- `NR_PARAMS` → `27_PARAMS_ARBITRAJE!A1:B100`
- `NR_STATUS` → `01_STATUS_PANEL!B3:P8`
- `NR_EXPORT_JSON` → `60_CONFIG_EXPORT!A1:B5000`
- `NR_ALERTS` → `04_ALERTS_BOARD!A1:E2000`
- `NR_RPC_LAT` → `07_RPC_LATENCY!A1:F2000`
- `NR_PYTH` → `09_PYTH_VERIFICATIONS!A1:E2000`

---

## Validaciones de Datos

### Hoja `20_BLOCKCHAINS`
- **Columna C (activo?):** Checkbox
- **Columnas D-E (RPCs):** URL válida

### Hoja `27_PARAMS_ARBITRAJE`
- **Columna B (valores):** Numérico

### Hoja `29_PYTH_FEEDS`
- **Columna A (symbol):** Lista de símbolos soportados

---

## Formato Condicional

### Hoja `01_STATUS_PANEL`
- `ACTIVO` → Relleno verde (#00C853)
- `EN PAUSA` → Relleno naranja (#FB8C00)
- `ADVERTENCIA` → Relleno amarillo (#FFD600)
- `POR FAVOR REVISAR` → Relleno morado (#8E24AA)
- `DETENIDO` → Relleno rojo (#D50000)

### Hoja `04_ALERTS_BOARD`
- `Crítico` → Texto rojo
- `Alto` → Texto naranja
- `Medio` → Texto amarillo
- `Bajo` → Texto verde

---

## Instrucciones de Uso

1. **Crear una copia de la plantilla** en tu Google Drive
2. **Compartir la hoja** con el `client_email` de la Service Account como **Editor**
3. **Copiar el Spreadsheet ID** de la URL
4. **Pegar el Apps Script** (`Code.gs`) en Extensiones → Apps Script
5. **Configurar Script Properties** en Apps Script:
   - `BACKEND_URL` = URL de tu BFF
   - `API_KEY` = Clave API de tu BFF
6. **Ejecutar `buildNamedRanges()`** desde el menú ARBITRAGEXPLUS
7. **Ejecutar `applyValidations()`** desde el menú ARBITRAGEXPLUS
8. **Ejecutar `protectPanels()`** desde el menú ARBITRAGEXPLUS
9. **Configurar triggers** para `pushConfig` (cada 10 min) y `refreshPools` (cada 6h)

---

## Notas Importantes

- **Todas las hojas "RAW" se alimentan por arrays** (Python/BFF → Sheets), nunca manual
- **Los paneles están protegidos** contra edición manual
- **La hoja `31_ROUTE_FINAL` es la única** que se exporta a los motores
- **El formato condicional** mejora la legibilidad y facilita la detección de problemas
- **Las funciones personalizadas** (`ARB_GET_*`) se actualizan automáticamente

---

**Autor:** Manus AI  
**Fecha:** 2025-10-11  
**Versión:** 1.0

