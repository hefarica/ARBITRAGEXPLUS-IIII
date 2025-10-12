# Especificación Completa de Google Sheets para ARBITRAGEXPLUS-IIII

Este documento detalla la estructura completa de cada hoja de cálculo de Google Sheets que conforma el "cerebro" del sistema ARBITRAGEXPLUS-IIII. Incluye la descripción de columnas, encabezados, tipos de datos, fórmulas, origen de los datos (manual o automatizado por el backend), validaciones y formato condicional.

**ID de la Hoja de Cálculo Principal**: `1qLKS8anyP8lb9jCVujT6KzTPjaSjNrAPYWhCxv4sChQ`

---

## 📊 Paneles de Monitoreo (Interfaz de Usuario)

Estos paneles están diseñados para la visualización en tiempo real del estado del sistema, oportunidades y alertas. La mayoría de sus celdas se actualizan automáticamente desde el backend a través de las funciones personalizadas de Apps Script (`ARB_GET_...`).

### **1. `00_HOME` - Portada y Navegación**

*   **Propósito**: Página de inicio con enlaces rápidos a otros paneles y una visión general de alto nivel.
*   **Tipo de Datos**: Mixto (texto, enlaces, funciones personalizadas).
*   **Columnas Clave**: No aplica una estructura tabular estricta.
*   **Campos Automatizados**: Puede mostrar un resumen de estado general usando `ARB_GET_STATUS("GENERAL")`.
*   **Campos Manuales**: Enlaces de navegación, texto descriptivo.
*   **Fórmulas**: `HYPERLINK()` para navegación, `ARB_GET_STATUS()` para resumen.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **2. `01_STATUS_PANEL` - Mapa de Flujo del Sistema**

*   **Propósito**: Visualización del estado de cada componente del sistema (BFF, Redis, Python Collector, Rust Engine, Executor, Pyth, Chains).
*   **Tipo de Datos**: Estado (texto/icono), latencia (número), última actualización (timestamp).
*   **Columnas Clave**:
    *   `A: Componente` (Texto): Nombre del servicio (e.g., `BFF`, `REDIS`, `PYTHON`, `RUST`, `TS EXEC`, `PYTH`, `CHAIN`).
    *   `B: Estado` (Texto/Icono): `✅ OK`, `⚠️ WARN`, `❌ ERROR`. Actualizado por `ARB_GET_STATUS(componente)`.
    *   `C: Latencia (ms)` (Número): Latencia de respuesta. Actualizado por `ARB_GET_RPC_LATENCY(componente)` o métricas internas.
    *   `D: Última Actualización` (Timestamp): Hora de la última comunicación exitosa. Actualizado por `ARB_GET_STATUS(componente)`.
    *   `E: Mensaje` (Texto): Mensaje de estado detallado.
*   **Campos Automatizados**: `Estado`, `Latencia (ms)`, `Última Actualización`, `Mensaje`.
*   **Campos Manuales**: `Componente` (para definir qué servicios monitorear).
*   **Fórmulas**: `ARB_GET_STATUS(A2)`, `ARB_GET_RPC_LATENCY(A2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores basados en `Estado` (Verde para OK, Amarillo para WARN, Rojo para ERROR).

### **3. `02_OPERATIONS` - Métricas Operacionales**

*   **Propósito**: Mostrar métricas clave de rendimiento y operación del bot.
*   **Tipo de Datos**: Números, porcentajes, tiempos.
*   **Columnas Clave**:
    *   `A: Métrica` (Texto): Nombre de la métrica (e.g., `Total Arbitrajes`, `Ganancia Total`, `ROI Promedio`, `Tasa de Éxito`, `Gas Total Gastado`).
    *   `B: Valor` (Número/Porcentaje): Valor actual de la métrica. Actualizado por `ARB_GET_METRIC(metrica)`.
    *   `C: Unidad` (Texto): Unidad de la métrica (e.g., `USD`, `%`, `ETH`).
*   **Campos Automatizados**: `Valor`.
*   **Campos Manuales**: `Métrica`, `Unidad`.
*   **Fórmulas**: `ARB_GET_METRIC(A2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Barras de datos, escalas de color para indicar tendencias.

### **4. `03_OPPORTUNITIES` - Top Rutas de Arbitraje**

*   **Propósito**: Listar las rutas de arbitraje más prometedoras detectadas por el Rust Engine.
*   **Tipo de Datos**: Mixto (texto, números, direcciones).
*   **Columnas Clave**:
    *   `A: Route ID` (Texto): Identificador único de la ruta. Actualizado por `ARB_GET_ROUTES()`.
    *   `B: Prioridad` (Texto): `ALTA`, `MEDIA`, `BAJA`. Actualizado por `ARB_GET_ROUTES()`.
    *   `C: ROI (%)` (Porcentaje): Retorno de Inversión esperado. Actualizado por `ARB_GET_ROUTES()`.
    *   `D: Latencia (ms)` (Número): Latencia estimada de ejecución. Actualizado por `ARB_GET_ROUTES()`.
    *   `E: Sharpe Ratio` (Número): Ratio de Sharpe de la ruta. Actualizado por `ARB_GET_ROUTES()`.
    *   `F: dG/dL` (Número): Derivada Ganancia/Latencia. Actualizado por `ARB_GET_ROUTES()`.
    *   `G: Path` (Texto): Secuencia de tokens en la ruta (e.g., `USDC -> WETH -> USDC`). Actualizado por `ARB_GET_ROUTES()`.
    *   `H: DEXs` (Texto): DEXs involucrados (e.g., `Uniswap V3, SushiSwap`). Actualizado por `ARB_GET_ROUTES()`.
    *   `I: Cadena` (Texto): Blockchain donde ocurre la oportunidad. Actualizado por `ARB_GET_ROUTES()`.
    *   `J: Status` (Texto): `READY`, `PENDING`, `REJECTED`. Actualizado por `ARB_GET_ROUTES()`.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: `ARB_GET_ROUTES()` en la celda A2, que llenará toda la tabla.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Prioridad` y `Status`.

### **5. `04_ALERTS_BOARD` - Tablero de Alertas en Tiempo Real**

*   **Propósito**: Mostrar alertas críticas y notificaciones del sistema.
*   **Tipo de Datos**: Timestamp, texto.
*   **Columnas Clave**:
    *   `A: Timestamp` (Timestamp): Hora de la alerta. Actualizado por `ARB_GET_ALERTS()`.
    *   `B: Nivel` (Texto): `CRÍTICO`, `ADVERTENCIA`, `INFO`. Actualizado por `ARB_GET_ALERTS()`.
    *   `C: Fuente` (Texto): Componente que generó la alerta (e.g., `Executor`, `Python Collector`, `Rust Engine`, `BFF`). Actualizado por `ARB_GET_ALERTS()`.
    *   `D: Mensaje` (Texto): Descripción de la alerta. Actualizado por `ARB_GET_ALERTS()`.
    *   `E: Detalles` (Texto): Información adicional (e.g., `txHash`, `routeId`). Actualizado por `ARB_GET_ALERTS()`.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: `ARB_GET_ALERTS()` en la celda A2.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Nivel` (Rojo para CRÍTICO, Amarillo para ADVERTENCIA).

### **6. `05_ENGINE_HEALTH` - Salud de Servicios**

*   **Propósito**: Monitoreo detallado del estado de salud de cada microservicio.
*   **Tipo de Datos**: Texto, timestamp, número.
*   **Columnas Clave**:
    *   `A: Servicio` (Texto): Nombre del microservicio (e.g., `api-server`, `ts-motor`, `pyth-signal-watcher`, `optimizer-rust`, `executor-ts`, `sheets-sync`, `python-collector`).
    *   `B: Estado` (Texto/Icono): `✅ OK`, `⚠️ WARN`, `❌ ERROR`. Actualizado por `ARB_GET_STATUS(servicio)`.
    *   `C: Último Heartbeat` (Timestamp): Hora del último mensaje de vida. Actualizado por `ARB_GET_STATUS(servicio)`.
    *   `D: Versión` (Texto): Versión del servicio. Actualizado por `ARB_GET_STATUS(servicio)`.
    *   `E: Uptime (min)` (Número): Tiempo de actividad en minutos. Actualizado por `ARB_GET_STATUS(servicio)`.
    *   `F: Errores (última hora)` (Número): Conteo de errores recientes. Actualizado por `ARB_GET_STATUS(servicio)`.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: `Servicio`.
*   **Fórmulas**: `ARB_GET_STATUS(A2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Estado`.

### **7. `06_EXECUTIONS_LIVE` - Últimas Ejecuciones**

*   **Propósito**: Mostrar un log en tiempo real de las transacciones de arbitraje ejecutadas.
*   **Tipo de Datos**: Timestamp, texto, número, hash.
*   **Columnas Clave**:
    *   `A: Timestamp` (Timestamp): Hora de la ejecución. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `B: Route ID` (Texto): ID de la ruta ejecutada. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `C: Status` (Texto): `SUCCESS`, `FAILED`, `PENDING`. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `D: Profit/Loss (USD)` (Número): Ganancia o pérdida en USD. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `E: Gas Usado` (Número): Gas consumido por la transacción. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `F: Tx Hash` (Texto): Hash de la transacción. Actualizado por `ARB_GET_EXEC_LOGS()`.
    *   `G: Detalles` (Texto): Mensaje adicional sobre la ejecución. Actualizado por `ARB_GET_EXEC_LOGS()`.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: `ARB_GET_EXEC_LOGS()` en la celda A2.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Status` (Verde para SUCCESS, Rojo para FAILED).

### **8. `07_RPC_LATENCY` - Latencias RPC**

*   **Propósito**: Monitorear la latencia de los proveedores RPC para cada blockchain.
*   **Tipo de Datos**: Texto, número.
*   **Columnas Clave**:
    *   `A: Cadena` (Texto): Nombre de la blockchain (e.g., `Ethereum`, `Arbitrum`, `Optimism`).
    *   `B: Proveedor RPC` (Texto): Nombre del proveedor (e.g., `Alchemy`, `Infura`, `PublicNode`).
    *   `C: Latencia (ms)` (Número): Latencia promedio. Actualizado por `ARB_GET_RPC_LATENCY(cadena, proveedor)`.
    *   `D: Última Prueba` (Timestamp): Hora de la última prueba de latencia. Actualizado por `ARB_GET_RPC_LATENCY(cadena, proveedor)`.
    *   `E: Errores (última hora)` (Número): Conteo de errores de conexión. Actualizado por `ARB_GET_RPC_LATENCY(cadena, proveedor)`.
*   **Campos Automatizados**: `Latencia (ms)`, `Última Prueba`, `Errores (última hora)`.
*   **Campos Manuales**: `Cadena`, `Proveedor RPC`.
*   **Fórmulas**: `ARB_GET_RPC_LATENCY(A2, B2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Escalas de color para `Latencia (ms)` (Verde para baja, Rojo para alta).

### **9. `08_STABLE_MONITOR` - Monitor de Stablecoins**

*   **Propósito**: Monitorear la paridad y liquidez de stablecoins en diferentes DEXs.
*   **Tipo de Datos**: Texto, número, porcentaje.
*   **Columnas Clave**:
    *   `A: Stablecoin` (Texto): Nombre de la stablecoin (e.g., `USDC`, `USDT`, `DAI`).
    *   `B: Cadena` (Texto): Blockchain.
    *   `C: DEX` (Texto): DEX donde se monitorea.
    *   `D: Precio (USD)` (Número): Precio actual en USD. Actualizado por `ARB_GET_STABLE_PRICE(stablecoin, cadena, dex)`.
    *   `E: Desviación (%)` (Porcentaje): Desviación de la paridad. Actualizado por `ARB_GET_STABLE_PRICE(stablecoin, cadena, dex)`.
    *   `F: Liquidez (USD)` (Número): Liquidez disponible. Actualizado por `ARB_GET_STABLE_PRICE(stablecoin, cadena, dex)`.
*   **Campos Automatizados**: `Precio (USD)`, `Desviación (%)`, `Liquidez (USD)`.
*   **Campos Manuales**: `Stablecoin`, `Cadena`, `DEX`.
*   **Fórmulas**: `ARB_GET_STABLE_PRICE(A2, B2, C2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Desviación (%)` (Rojo si > 0.5%).

### **10. `09_PYTH_VERIFICATIONS` - Verificaciones Pyth**

*   **Propósito**: Mostrar el estado de las verificaciones de precios de Pyth Network.
*   **Tipo de Datos**: Texto, número, timestamp.
*   **Columnas Clave**:
    *   `A: Símbolo` (Texto): Par de trading (e.g., `ETH/USD`, `BTC/USD`).
    *   `B: Price Feed ID` (Texto): ID del feed de Pyth.
    *   `C: Precio Pyth` (Número): Precio reportado por Pyth. Actualizado por `ARB_GET_PYTH(símbolo)`.
    *   `D: Confianza Pyth` (Número): Intervalo de confianza. Actualizado por `ARB_GET_PYTH(símbolo)`.
    *   `E: Última Publicación` (Timestamp): Hora de la última publicación. Actualizado por `ARB_GET_PYTH(símbolo)`.
    *   `F: Estado` (Texto): `VÁLIDO`, `OBSOLETO`, `ALTA_INCERTIDUMBRE`. Actualizado por `ARB_GET_PYTH(símbolo)`.
*   **Campos Automatizados**: `Precio Pyth`, `Confianza Pyth`, `Última Publicación`, `Estado`.
*   **Campos Manuales**: `Símbolo`, `Price Feed ID`.
*   **Fórmulas**: `ARB_GET_PYTH(A2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Estado`.

### **11. `10_DATA_FEEDS` - Visor de Arrays Crudos**

*   **Propósito**: Mostrar datos crudos de diferentes fuentes en formato de array para depuración y análisis.
*   **Tipo de Datos**: JSON (texto).
*   **Columnas Clave**:
    *   `A: Fuente` (Texto): Nombre de la fuente de datos (e.g., `DEX_CANDIDATES`, `ASSETS_RAW`, `POOLS_RAW`).
    *   `B: Datos Crudos (JSON)` (Texto): Contenido JSON. Actualizado por `ARB_GET_RAW_DATA(fuente)`.
*   **Campos Automatizados**: `Datos Crudos (JSON)`.
*   **Campos Manuales**: `Fuente`.
*   **Fórmulas**: `ARB_GET_RAW_DATA(A2)`.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **12. `11_DASH_EXPORT` - Export para BI**

*   **Propósito**: Hoja dedicada a exportar datos limpios y estructurados para herramientas de Business Intelligence (BI) como Looker Studio.
*   **Tipo de Datos**: Depende de los datos exportados.
*   **Columnas Clave**: Se replicarán las columnas de las hojas de datos relevantes, con posibles transformaciones.
*   **Campos Automatizados**: Todos, mediante fórmulas que referencian otras hojas o funciones `ARB_GET_...`.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: Referencias a otras hojas (e.g., `=QUERY('06_EXECUTIONS_LIVE'!A:G, "SELECT * WHERE C = 'SUCCESS'")`).
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

---

## 📚 Hojas de Datos y Configuración (Backend)

Estas hojas son utilizadas por el backend (Python Collector, Rust Engine, Executor, BFF) para leer configuraciones y escribir datos crudos o procesados. Algunas celdas pueden ser de entrada manual para configuración, mientras que otras son exclusivamente para salida automatizada.

### **13. `20_BLOCKCHAINS` - Configuración de Cadenas**

*   **Propósito**: Definir las blockchains soportadas y sus configuraciones RPC.
*   **Tipo de Datos**: Texto, URL, número.
*   **Columnas Clave**:
    *   `A: ID Cadena` (Texto): Identificador único (e.g., `ethereum`, `arbitrum`). **Manual**.
    *   `B: Nombre` (Texto): Nombre legible. **Manual**.
    *   `C: RPC URL` (URL): URL del nodo RPC principal. **Manual**.
    *   `D: Chain ID` (Número): ID de la cadena. **Manual**.
    *   `E: Explorer URL` (URL): URL del explorador de bloques. **Manual**.
    *   `F: Status` (Texto): `ACTIVO`, `INACTIVO`. **Manual** (para habilitar/deshabilitar).
    *   `G: Última Actualización` (Timestamp): Hora de la última actualización de datos de la cadena. **Automatizado** (Python Collector).
*   **Campos Automatizados**: `Última Actualización`.
*   **Campos Manuales**: `ID Cadena`, `Nombre`, `RPC URL`, `Chain ID`, `Explorer URL`, `Status`.
*   **Validaciones**: `ID Cadena` (único), `RPC URL` (formato URL), `Status` (lista desplegable `ACTIVO/INACTIVO`).
*   **Formato Condicional**: N/A.

### **14. `21_DEX_CANDIDATES_RAW` - DEXs Candidatos Crudos**

*   **Propósito**: Almacenar datos crudos de DEXs recolectados por el Python Collector.
*   **Tipo de Datos**: Texto, URL, número.
*   **Columnas Clave**:
    *   `A: ID DEX` (Texto): Identificador único (e.g., `uniswap-v3-ethereum`). **Automatizado** (Python Collector).
    *   `B: Nombre` (Texto): Nombre del DEX. **Automatizado**.
    *   `C: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `D: Tipo` (Texto): `AMM`, `OrderBook`. **Automatizado**.
    *   `E: URL` (URL): URL del DEX. **Automatizado**.
    *   `F: TVL (USD)` (Número): Valor Total Bloqueado. **Automatizado**.
    *   `G: Volumen 24h (USD)` (Número): Volumen de trading en 24h. **Automatizado**.
    *   `H: Última Actualización` (Timestamp): Hora de la última recolección. **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **15. `22_DEX_FILTERED` - DEXs Filtrados**

*   **Propósito**: Lista de DEXs seleccionados y configurados para ser usados por el bot.
*   **Tipo de Datos**: Texto, URL, número.
*   **Columnas Clave**:
    *   `A: ID DEX` (Texto): Identificador único. **Manual** (selección de `21_DEX_CANDIDATES_RAW`).
    *   `B: Nombre` (Texto): Nombre del DEX. **Fórmula** (`=VLOOKUP(A2, '21_DEX_CANDIDATES_RAW'!A:H, 2, FALSE)`).
    *   `C: Cadena` (Texto): Blockchain. **Fórmula**.
    *   `D: Tipo` (Texto): Tipo de DEX. **Fórmula**.
    *   `E: Dirección Contrato` (Texto): Dirección del contrato Router/Factory. **Manual**.
    *   `F: Habilitado` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `G: Prioridad` (Número): 1 (alta) a 5 (baja). **Manual**.
*   **Campos Automatizados**: `Nombre`, `Cadena`, `Tipo` (vía VLOOKUP).
*   **Campos Manuales**: `ID DEX`, `Dirección Contrato`, `Habilitado`, `Prioridad`.
*   **Validaciones**: `ID DEX` (lista desplegable de `21_DEX_CANDIDATES_RAW`), `Habilitado` (casilla de verificación), `Prioridad` (número entre 1 y 5).
*   **Formato Condicional**: N/A.

### **16. `23_ASSETS_RAW` - Assets Crudos**

*   **Propósito**: Almacenar datos crudos de activos (tokens) recolectados por el Python Collector.
*   **Tipo de Datos**: Texto, dirección, número.
*   **Columnas Clave**:
    *   `A: Símbolo` (Texto): Símbolo del token (e.g., `WETH`, `USDC`). **Automatizado** (Python Collector).
    *   `B: Nombre` (Texto): Nombre completo del token. **Automatizado**.
    *   `C: Dirección` (Texto): Dirección del contrato del token. **Automatizado**.
    *   `D: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `E: Decimales` (Número): Decimales del token. **Automatizado**.
    *   `F: Precio (USD)` (Número): Precio actual en USD. **Automatizado**.
    *   `G: TVL (USD)` (Número): Valor Total Bloqueado. **Automatizado**.
    *   `H: Última Actualización` (Timestamp): Hora de la última recolección. **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **17. `24_ASSETS_OPTIMOS` - Assets Óptimos**

*   **Propósito**: Lista de activos seleccionados y configurados para ser usados en estrategias de arbitraje.
*   **Tipo de Datos**: Texto, dirección, booleano.
*   **Columnas Clave**:
    *   `A: Símbolo` (Texto): Símbolo del token. **Manual** (selección de `23_ASSETS_RAW`).
    *   `B: Nombre` (Texto): Nombre completo. **Fórmula** (`=VLOOKUP(A2, '23_ASSETS_RAW'!A:H, 2, FALSE)`).
    *   `C: Dirección` (Texto): Dirección del contrato. **Fórmula**.
    *   `D: Cadena` (Texto): Blockchain. **Fórmula**.
    *   `E: Habilitado` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `F: Es Stablecoin` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `G: Es Base Asset` (Booleano): `TRUE`/`FALSE` (e.g., WETH, WBTC). **Manual**.
*   **Campos Automatizados**: `Nombre`, `Dirección`, `Cadena` (vía VLOOKUP).
*   **Campos Manuales**: `Símbolo`, `Habilitado`, `Es Stablecoin`, `Es Base Asset`.
*   **Validaciones**: `Símbolo` (lista desplegable de `23_ASSETS_RAW`), `Habilitado`, `Es Stablecoin`, `Es Base Asset` (casillas de verificación).
*   **Formato Condicional**: N/A.

### **18. `25_POOLS_RAW` - Pools Crudos**

*   **Propósito**: Almacenar datos crudos de pools de liquidez recolectados por el Python Collector (Subgraphs).
*   **Tipo de Datos**: Texto, dirección, número, porcentaje.
*   **Columnas Clave**:
    *   `A: ID Pool` (Texto): Identificador único del pool. **Automatizado** (Python Collector).
    *   `B: DEX` (Texto): DEX al que pertenece. **Automatizado**.
    *   `C: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `D: Token 0 Símbolo` (Texto): Símbolo del Token 0. **Automatizado**.
    *   `E: Token 0 Dirección` (Texto): Dirección del Token 0. **Automatizado**.
    *   `F: Token 1 Símbolo` (Texto): Símbolo del Token 1. **Automatizado**.
    *   `G: Token 1 Dirección` (Texto): Dirección del Token 1. **Automatizado**.
    *   `H: Dirección Pool` (Texto): Dirección del contrato del pool. **Automatizado**.
    *   `I: Fee (%)` (Porcentaje): Comisión del pool. **Automatizado**.
    *   `J: Liquidez (USD)` (Número): Liquidez total en USD. **Automatizado**.
    *   `K: Volumen 24h (USD)` (Número): Volumen de trading en 24h. **Automatizado**.
    *   `L: Última Actualización` (Timestamp): Hora de la última recolección. **Automatizado**.
    *   `M: Honeypot Risk` (Booleano): `TRUE`/`FALSE`. **Automatizado** (Python Collector).
    *   `N: Whale Concentration Risk` (Booleano): `TRUE`/`FALSE`. **Automatizado** (Python Collector).
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Honeypot Risk` y `Whale Concentration Risk` (Rojo si TRUE).

### **19. `26_POOLS_RECOMENDADOS` - Pools Recomendados**

*   **Propósito**: Lista de pools filtrados y seleccionados para la construcción de rutas.
*   **Tipo de Datos**: Texto, dirección, booleano.
*   **Columnas Clave**:
    *   `A: ID Pool` (Texto): Identificador único. **Manual** (selección de `25_POOLS_RAW`).
    *   `B: DEX` (Texto): DEX. **Fórmula** (`=VLOOKUP(A2, '25_POOLS_RAW'!A:N, 2, FALSE)`).
    *   `C: Cadena` (Texto): Blockchain. **Fórmula**.
    *   `D: Token 0 Símbolo` (Texto): Símbolo Token 0. **Fórmula**.
    *   `E: Token 1 Símbolo` (Texto): Símbolo Token 1. **Fórmula**.
    *   `F: Dirección Pool` (Texto): Dirección del contrato. **Fórmula**.
    *   `G: Habilitado` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `H: Prioridad` (Número): 1 (alta) a 5 (baja). **Manual**.
*   **Campos Automatizados**: `DEX`, `Cadena`, `Token 0 Símbolo`, `Token 1 Símbolo`, `Dirección Pool` (vía VLOOKUP).
*   **Campos Manuales**: `ID Pool`, `Habilitado`, `Prioridad`.
*   **Validaciones**: `ID Pool` (lista desplegable de `25_POOLS_RAW`), `Habilitado` (casilla de verificación), `Prioridad` (número entre 1 y 5).
*   **Formato Condicional**: N/A.

### **20. `27_PARAMS_ARBITRAJE` - Parámetros de Arbitraje**

*   **Propósito**: Configuración de parámetros globales para el motor de arbitraje.
*   **Tipo de Datos**: Texto, número, porcentaje.
*   **Columnas Clave**:
    *   `A: Parámetro` (Texto): Nombre del parámetro (e.g., `MIN_ROI_PERCENT`, `MAX_GAS_PRICE_GWEI`, `SLIPPAGE_TOLERANCE`, `MIN_TVL_POOL_USD`). **Manual**.
    *   `B: Valor` (Número/Porcentaje): Valor del parámetro. **Manual**.
    *   `C: Descripción` (Texto): Descripción del parámetro. **Manual**.
*   **Campos Automatizados**: N/A.
*   **Campos Manuales**: `Parámetro`, `Valor`, `Descripción`.
*   **Validaciones**: `Valor` (número, porcentaje).
*   **Formato Condicional**: N/A.

### **21. `28_STRATEGY_RULES` - Reglas de Estrategia**

*   **Propósito**: Definir reglas complejas para la selección y ejecución de rutas de arbitraje.
*   **Tipo de Datos**: Texto, booleano, JSON.
*   **Columnas Clave**:
    *   `A: ID Regla` (Texto): Identificador único. **Manual**.
    *   `B: Nombre` (Texto): Nombre de la regla. **Manual**.
    *   `C: Habilitada` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `D: Tipo` (Texto): `FILTRO`, `SCORING`, `EJECUCIÓN`. **Manual**.
    *   `E: Lógica (JSON)` (Texto): Lógica de la regla en formato JSON (e.g., `{ "min_roi": 0.003, "max_latency": 200 }`). **Manual**.
    *   `F: Prioridad` (Número): 1 (alta) a 5 (baja). **Manual**.
*   **Campos Automatizados**: N/A.
*   **Campos Manuales**: `ID Regla`, `Nombre`, `Habilitada`, `Tipo`, `Lógica (JSON)`, `Prioridad`.
*   **Validaciones**: `Habilitada` (casilla de verificación), `Tipo` (lista desplegable), `Lógica (JSON)` (validación de formato JSON).
*   **Formato Condicional**: N/A.

### **22. `29_PYTH_FEEDS` - Feeds de Pyth**

*   **Propósito**: Configuración de los feeds de precios de Pyth Network a monitorear.
*   **Tipo de Datos**: Texto, dirección, número.
*   **Columnas Clave**:
    *   `A: Símbolo` (Texto): Par de trading. **Manual**.
    *   `B: Price Feed ID` (Texto): ID del feed de Pyth. **Manual**.
    *   `C: Cadena` (Texto): Blockchain. **Manual**.
    *   `D: Habilitado` (Booleano): `TRUE`/`FALSE`. **Manual**.
    *   `E: Umbral de Confianza (%)` (Porcentaje): Máxima desviación de confianza aceptable. **Manual**.
    *   `F: Umbral de Antigüedad (segundos)` (Número): Máximo tiempo desde la última publicación. **Manual**.
*   **Campos Automatizados**: N/A.
*   **Campos Manuales**: `Símbolo`, `Price Feed ID`, `Cadena`, `Habilitado`, `Umbral de Confianza (%)`, `Umbral de Antigüedad (segundos)`.
*   **Validaciones**: `Habilitado` (casilla de verificación), `Umbral de Confianza (%)` (porcentaje), `Umbral de Antigüedad (segundos)` (número).
*   **Formato Condicional**: N/A.

### **23. `30_ROUTE_AUTOGEN` - Rutas Autogeneradas (RAW)**

*   **Propósito**: Almacenar rutas de arbitraje generadas por el Python Collector o el Rust Engine antes del scoring final.
*   **Tipo de Datos**: Texto, número, JSON.
*   **Columnas Clave**:
    *   `A: Route ID` (Texto): Identificador único. **Automatizado**.
    *   `B: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `C: Path (JSON)` (Texto): Ruta de tokens y DEXs en formato JSON. **Automatizado**.
    *   `D: ROI (%)` (Porcentaje): ROI estimado. **Automatizado**.
    *   `E: Latencia (ms)` (Número): Latencia estimada. **Automatizado**.
    *   `F: Gap (%)` (Porcentaje): Diferencia de precio. **Automatizado**.
    *   `G: TVL Mínimo (USD)` (Número): TVL mínimo requerido. **Automatizado**.
    *   `H: Última Generación` (Timestamp): Hora de generación. **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **24. `31_ROUTE_FINAL` - Rutas Finales (Scoreadas)**

*   **Propósito**: Almacenar las rutas de arbitraje scoreadas y priorizadas por el Rust Engine, listas para ejecución.
*   **Tipo de Datos**: Texto, número, JSON.
*   **Columnas Clave**:
    *   `A: Route ID` (Texto): Identificador único. **Automatizado** (Rust Engine).
    *   `B: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `C: Path (JSON)` (Texto): Ruta de tokens y DEXs. **Automatizado**.
    *   `D: ROI (%)` (Porcentaje): ROI final. **Automatizado**.
    *   `E: Latencia (ms)` (Número): Latencia final. **Automatizado**.
    *   `F: Sharpe Ratio` (Número): Sharpe Ratio. **Automatizado**.
    *   `G: dG/dL` (Número): dG/dL. **Automatizado**.
    *   `H: Weighted Score` (Número): Puntuación ponderada. **Automatizado**.
    *   `I: Prioridad` (Texto): `ALTA`, `MEDIA`, `BAJA`. **Automatizado**.
    *   `J: Status` (Texto): `READY`, `PENDING`, `REJECTED`. **Automatizado**.
    *   `K: Último Score` (Timestamp): Hora del último scoring. **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Prioridad` y `Status`.

### **25. `40_VALIDATION` - Validaciones Cruzadas**

*   **Propósito**: Hoja para realizar validaciones de consistencia entre diferentes fuentes de datos y configuraciones.
*   **Tipo de Datos**: Texto, booleano.
*   **Columnas Clave**:
    *   `A: Validación` (Texto): Descripción de la validación (e.g., `DEXs habilitados vs. DEXs en pools`).
    *   `B: Resultado` (Booleano): `TRUE` (pasa) / `FALSE` (falla). **Fórmula**.
    *   `C: Mensaje` (Texto): Detalles si la validación falla. **Fórmula**.
*   **Campos Automatizados**: `Resultado`, `Mensaje`.
*   **Campos Manuales**: `Validación`.
*   **Fórmulas**: Fórmulas complejas que comparan datos de otras hojas (e.g., `=IF(COUNTIF('22_DEX_FILTERED'!F:F, TRUE) > 0, TRUE, FALSE)`).
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Resultado` (Verde para TRUE, Rojo para FALSE).

### **26. `41_GUARDRAILS` - Guardrails del Sistema**

*   **Propósito**: Configuración de los parámetros de seguridad y límites para la ejecución de arbitrajes.
*   **Tipo de Datos**: Texto, número, porcentaje.
*   **Columnas Clave**:
    *   `A: Parámetro` (Texto): Nombre del guardrail (e.g., `MAX_SLIPPAGE_PERCENT`, `MAX_GAS_PRICE_GWEI`, `PYTH_PRICE_DEVIATION_THRESHOLD`, `EXECUTION_DEADLINE_SECONDS`). **Manual**.
    *   `B: Valor` (Número/Porcentaje): Valor límite. **Manual**.
    *   `C: Descripción` (Texto): Descripción del guardrail. **Manual**.
*   **Campos Automatizados**: N/A.
*   **Campos Manuales**: `Parámetro`, `Valor`, `Descripción`.
*   **Validaciones**: `Valor` (número, porcentaje).
*   **Formato Condicional**: N/A.

### **27. `50_EXEC_LOG` - Log de Ejecuciones**

*   **Propósito**: Registro detallado de cada intento de ejecución de arbitraje.
*   **Tipo de Datos**: Timestamp, texto, número, hash.
*   **Columnas Clave**:
    *   `A: Timestamp` (Timestamp): Hora de la ejecución. **Automatizado** (TypeScript Executor).
    *   `B: Route ID` (Texto): ID de la ruta. **Automatizado**.
    *   `C: Status` (Texto): `SUCCESS`, `FAILED`, `SIMULATED`. **Automatizado**.
    *   `D: Profit/Loss (USD)` (Número): Ganancia o pérdida. **Automatizado**.
    *   `E: Gas Usado` (Número): Gas consumido. **Automatizado**.
    *   `F: Tx Hash` (Texto): Hash de la transacción. **Automatizado**.
    *   `G: Cadena` (Texto): Blockchain. **Automatizado**.
    *   `H: Detalles` (Texto): Mensaje adicional. **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Status`.

### **28. `51_ERRORS_LOG` - Log de Errores**

*   **Propósito**: Registro detallado de todos los errores críticos y advertencias del sistema.
*   **Tipo de Datos**: Timestamp, texto.
*   **Columnas Clave**:
    *   `A: Timestamp` (Timestamp): Hora del error. **Automatizado** (Todos los servicios).
    *   `B: Fuente` (Texto): Componente que generó el error. **Automatizado**.
    *   `C: Nivel` (Texto): `ERROR`, `WARN`. **Automatizado**.
    *   `D: Mensaje` (Texto): Descripción del error. **Automatizado**.
    *   `E: Detalles` (Texto): Información adicional (e.g., stack trace, `routeId`, `txHash`). **Automatizado**.
*   **Campos Automatizados**: Todas las columnas.
*   **Campos Manuales**: N/A.
*   **Validaciones**: N/A.
*   **Formato Condicional**: Colores para `Nivel`.

### **29. `60_CONFIG_EXPORT` - Exportación de Configuración (JSON)**

*   **Propósito**: Hoja para exportar la configuración consolidada de Google Sheets en formato JSON, que será leída por el BFF.
*   **Tipo de Datos**: JSON (texto).
*   **Columnas Clave**:
    *   `A: Configuración (JSON)` (Texto): Contenido JSON de toda la configuración. **Fórmula** (`=JSON.stringify(QUERY(...))` o similar).
*   **Campos Automatizados**: `Configuración (JSON)`.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: Una fórmula compleja que consolida datos de `20_BLOCKCHAINS`, `22_DEX_FILTERED`, `24_ASSETS_OPTIMOS`, `26_POOLS_RECOMENDADOS`, `27_PARAMS_ARBITRAJE`, `28_STRATEGY_RULES`, `29_PYTH_FEEDS`, `41_GUARDRAILS` en un único objeto JSON.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **30. `70_LOOKER_DATA` - Datos para BI**

*   **Propósito**: Hoja similar a `11_DASH_EXPORT` pero posiblemente con datos más agregados o transformados específicamente para Looker Studio.
*   **Tipo de Datos**: Depende de los datos exportados.
*   **Columnas Clave**: Se replicarán las columnas de las hojas de datos relevantes, con posibles transformaciones.
*   **Campos Automatizados**: Todos, mediante fórmulas que referencian otras hojas o funciones `ARB_GET_...`.
*   **Campos Manuales**: N/A.
*   **Fórmulas**: Referencias a otras hojas (e.g., `=QUERY('50_EXEC_LOG'!A:H, "SELECT * WHERE C = 'SUCCESS'")`).
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

### **31. `90_PUBLIC_DASHBOARD` - Dashboard Público (Opcional)**

*   **Propósito**: Un dashboard simplificado para compartir públicamente, mostrando métricas de alto nivel sin exponer información sensible.
*   **Tipo de Datos**: Mixto.
*   **Columnas Clave**: No aplica una estructura tabular estricta.
*   **Campos Automatizados**: Resúmenes de métricas clave (e.g., `Total Profit`, `Total Trades`, `Success Rate`).
*   **Campos Manuales**: N/A.
*   **Fórmulas**: `ARB_GET_METRIC()`, referencias a otras hojas.
*   **Validaciones**: N/A.
*   **Formato Condicional**: N/A.

---

## ⚠️ **Consideraciones Importantes**

*   **Autenticación**: Asegúrate de que la Service Account de Google Cloud tenga permisos de **Editor** en esta hoja de cálculo.
*   **API Key**: La `API_KEY` configurada en Apps Script debe coincidir con la esperada por tu BFF para la autenticación.
*   **BACKEND_URL**: La `BACKEND_URL` debe ser accesible desde los servidores de Google (donde se ejecuta Apps Script). Si tu BFF está en `localhost`, no funcionará. Necesitarás desplegarlo en un entorno público o usar un túnel como `ngrok` para desarrollo.
*   **Fórmulas de Apps Script**: Las funciones `ARB_GET_...` se actualizarán automáticamente cuando Google Sheets las evalúe. Para forzar una actualización, puedes recargar la hoja o editar/deshacer una celda que contenga la fórmula.
*   **Triggers**: Los activadores de `pushConfig` y `refreshPools` son cruciales para mantener la configuración del backend sincronizada y los datos de pools actualizados.

---

Este documento proporciona una guía exhaustiva para la construcción y validación de tu "cerebro" de Google Sheets. Una vez que hayas configurado tu hoja de cálculo siguiendo estas especificaciones y los pasos manuales anteriores, el sistema estará listo para una validación completa y la integración de los componentes restantes del backend.
