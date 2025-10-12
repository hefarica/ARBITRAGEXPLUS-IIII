# Python Collector - ARBITRAGEXPLUS

Servicio de recolección de datos para alimentar las hojas RAW de Google Sheets con información de DeFiLlama, Subgraphs, RPC health checks y heurísticas anti-rug.

## Funcionalidades

- **Recolección de DEX Candidates**: Obtiene datos de DEXs desde DeFiLlama y los escribe en `21_DEX_CANDIDATES_RAW`
- **Verificación de Latencia RPC**: Mide la latencia de RPCs de PublicNode/LlamaNodes y escribe en `07_RPC_LATENCY`
- **Recolección de Assets**: Obtiene datos de tokens y escribe en `23_ASSETS_RAW`
- **Recolección de Pools**: Obtiene datos de pools de liquidez y escribe en `25_POOLS_RAW`
- **Heartbeat**: Actualiza el estado del servicio en `05_ENGINE_HEALTH`

## Instalación

```bash
# Crear entorno virtual
python3 -m venv venv
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales
```

## Configuración

1. **Google Sheets Service Account**:
   - Crear Service Account en Google Cloud Console
   - Descargar JSON de credenciales
   - Guardar en `keys/gsheets-sa.json`
   - Compartir el Spreadsheet con el `client_email` de la Service Account

2. **Variables de Entorno**:
   ```bash
   SPREADSHEET_ID=tu_spreadsheet_id
   GOOGLE_APPLICATION_CREDENTIALS=keys/gsheets-sa.json
   ```

## Uso

```bash
# Ejecutar el collector
python collector.py
```

El servicio ejecutará un ciclo continuo de recolección cada 60 segundos.

## Hojas de Google Sheets Actualizadas

| Hoja | Descripción | Frecuencia |
|------|-------------|------------|
| `21_DEX_CANDIDATES_RAW` | Candidatos de DEX desde DeFiLlama | Cada ciclo |
| `07_RPC_LATENCY` | Latencias de RPCs | Cada ciclo |
| `23_ASSETS_RAW` | Assets/tokens crudos | Cada ciclo |
| `25_POOLS_RAW` | Pools de liquidez crudos | Cada ciclo |
| `05_ENGINE_HEALTH` | Heartbeat del servicio | Cada ciclo |

## Arquitectura

```
┌─────────────────────┐
│  Python Collector   │
└──────────┬──────────┘
           │
           ├─────> DeFiLlama API
           ├─────> PublicNode RPCs
           ├─────> LlamaNodes RPCs
           └─────> Google Sheets API
                   │
                   ▼
           ┌──────────────────┐
           │  Google Sheets   │
           │  (Hojas RAW)     │
           └──────────────────┘
```

## Fuentes de Datos

- **DeFiLlama**: Protocolos, TVL, volúmenes
- **PublicNode**: RPCs gratuitos para verificación de latencia
- **LlamaNodes**: RPCs alternativos
- **Tokenlists**: Listas de tokens verificados (futuro)
- **Subgraphs**: Datos de pools en tiempo real (futuro)

## Heurísticas Anti-Rug

El collector implementa heurísticas para detectar posibles rugs:

- **Rug Score**: Puntuación de 0-100 basada en:
  - Verificación de código
  - Funciones de owner
  - Concentración de whales
  - Edad del contrato
  - Auditorías

## Próximas Mejoras

- [ ] Integración con Subgraphs de Uniswap/PancakeSwap
- [ ] Verificación on-chain de contratos
- [ ] Análisis de whale concentration
- [ ] Integración con CoinGecko para precios
- [ ] Cache local para reducir llamadas API
- [ ] Métricas de Prometheus

## Logs

El servicio imprime logs en stdout con el formato:

```
[INFO] Mensaje informativo
[ERROR] Mensaje de error
[WARN] Mensaje de advertencia
```

## Manejo de Errores

- **Rate Limiting**: El servicio respeta los límites de rate de las APIs
- **Timeouts**: Timeouts configurables para cada fuente
- **Reintentos**: Reintentos automáticos con backoff exponencial
- **Graceful Degradation**: Si una fuente falla, continúa con las demás

---

**Autor**: Manus AI  
**Versión**: 1.0.0  
**Fecha**: 2025-10-11

