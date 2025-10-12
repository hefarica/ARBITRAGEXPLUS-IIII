# Rust Engine - ARBITRAGEXPLUS

Motor de optimización y scoring de rutas de arbitraje implementado en Rust para máximo rendimiento.

## Características

- ✅ **Cálculo de Sharpe Ratio**: Evaluación de riesgo/retorno de cada ruta
- ✅ **Cálculo de dG/dL**: Derivada de ganancia sobre latencia para optimización temporal
- ✅ **Scoring Ponderado**: Combina múltiples factores (Sharpe, dG/dL, fill probability, TVL, gap)
- ✅ **Integración con Redis**: Lee rutas candidatas y publica rutas scoreadas
- ✅ **API REST**: Endpoints `/solve`, `/score` y `/score-batch`

## Instalación

```bash
# Instalar Rust (si no está instalado)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Compilar el proyecto
cargo build --release

# Ejecutar
cargo run --release
```

## Configuración

Crear un archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Variables de entorno:

- `REDIS_URL`: URL de conexión a Redis (default: `redis://127.0.0.1:6379`)
- `RUST_LOG`: Nivel de logging (default: `info`)
- `PORT`: Puerto del servidor (default: `3000`)

## Endpoints

### `GET /health`

Health check del servicio.

**Respuesta:**
```json
{
  "status": "healthy",
  "service": "rust-engine",
  "version": "1.0.0"
}
```

### `POST /score`

Scorea una sola ruta de arbitraje.

**Request:**
```json
{
  "route": {
    "route_id": "route_001",
    "path": ["USDC", "ETH", "USDC"],
    "hops": 2,
    "chains": ["arbitrum", "arbitrum"],
    "dexes": ["uniswap-v3", "sushiswap"],
    "gap_percent": 0.75,
    "roi_net_percent": 0.50,
    "tvl_min": 1000000.0,
    "latency_ms": 150.0,
    "fill_probability": 0.85,
    "historical_volatility": 0.02,
    "risk_free_rate": 0.0
  }
}
```

**Respuesta:**
```json
{
  "scored_route": {
    "route_id": "route_001",
    "path": ["USDC", "ETH", "USDC"],
    "sharpe_ratio": 25.0,
    "dg_dl": 0.00333,
    "weighted_score": 0.75,
    "priority": "ALTA",
    "status": "READY"
  },
  "status": "success"
}
```

### `POST /score-batch`

Scorea múltiples rutas de arbitraje en batch.

**Request:**
```json
{
  "routes": [
    {
      "route_id": "route_001",
      ...
    },
    {
      "route_id": "route_002",
      ...
    }
  ]
}
```

**Respuesta:**
```json
{
  "scored_routes": [...],
  "total_routes": 2,
  "status": "success"
}
```

### `POST /solve`

Scorea y filtra rutas según constraints.

**Request:**
```json
{
  "routes": [...],
  "constraints": {
    "max_routes": 10,
    "min_roi": 0.3,
    "max_latency": 500.0
  }
}
```

**Respuesta:**
```json
{
  "scored_routes": [...],
  "total_routes": 10,
  "status": "success"
}
```

## Algoritmo de Scoring

El algoritmo de scoring combina múltiples factores para determinar la calidad de una ruta de arbitraje:

### 1. Sharpe Ratio

```
Sharpe Ratio = (ROI - Risk Free Rate) / Historical Volatility
```

Mide el retorno ajustado por riesgo.

### 2. dG/dL (Derivada Ganancia/Latencia)

```
dG/dL ≈ ROI / Latency (ms)
```

Optimiza para rutas con alta ganancia y baja latencia.

### 3. Weighted Score

```
weighted_score = w1*sharpe + w2*dg_dl + w3*fill_prob + w4*log(tvl) + w5*gap
```

Donde:
- `w1 = 0.25` (peso de Sharpe Ratio)
- `w2 = 0.30` (peso de dG/dL)
- `w3 = 0.20` (peso de fill probability)
- `w4 = 0.15` (peso de TVL normalizado)
- `w5 = 0.10` (peso de gap)

### 4. Prioridad

- **ALTA**: `weighted_score >= 0.7`
- **MEDIA**: `0.4 <= weighted_score < 0.7`
- **BAJA**: `weighted_score < 0.4`

### 5. Estado

- **READY**: `weighted_score >= 0.5` y cumple requisitos mínimos
- **PENDING**: `weighted_score < 0.5` pero cumple requisitos mínimos
- **REJECTED**: No cumple requisitos mínimos (ROI < 0.1% o latencia > 5000ms)

## Integración con Redis

El Rust Engine guarda las rutas scoreadas en Redis para que otros servicios las consuman:

- **Keys individuales**: `arbitrage:routes:scored:{route_id}` (TTL: 1 hora)
- **Sorted Set**: `arbitrage:routes:scored:sorted` (ordenado por `weighted_score`)

## Desarrollo

```bash
# Compilar en modo desarrollo
cargo build

# Ejecutar en modo desarrollo con logs
RUST_LOG=debug cargo run

# Ejecutar tests
cargo test

# Formatear código
cargo fmt

# Linting
cargo clippy
```

## Producción

```bash
# Compilar para producción
cargo build --release

# Ejecutar binario
./target/release/optimizer-rust
```

## Dependencias

- `axum`: Framework web asíncrono
- `tokio`: Runtime asíncrono
- `serde`: Serialización/deserialización
- `serde_json`: Soporte JSON
- `redis`: Cliente Redis asíncrono

## Licencia

MIT

