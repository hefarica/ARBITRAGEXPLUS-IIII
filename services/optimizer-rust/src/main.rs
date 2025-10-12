use axum::{
    extract::State,
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tokio::sync::RwLock;

// ============================================================================
// ESTRUCTURAS DE DATOS
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
struct ArbitrageRoute {
    route_id: String,
    path: Vec<String>,          // ["USDC", "ETH", "USDC"]
    hops: usize,                 // 2
    chains: Vec<String>,         // ["arbitrum", "arbitrum"]
    dexes: Vec<String>,          // ["uniswap-v3", "sushiswap"]
    gap_percent: f64,            // 0.75
    roi_net_percent: f64,        // 0.50
    tvl_min: f64,                // 1000000.0
    latency_ms: f64,             // 150.0
    fill_probability: f64,       // 0.85
    historical_volatility: f64,  // 0.02 (para Sharpe)
    risk_free_rate: f64,         // 0.0 (para Sharpe)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct ScoredRoute {
    #[serde(flatten)]
    route: ArbitrageRoute,
    sharpe_ratio: f64,
    dg_dl: f64,              // Derivada ganancia/latencia
    weighted_score: f64,     // Score final ponderado
    priority: String,        // "ALTA", "MEDIA", "BAJA"
    status: String,          // "READY", "PENDING", "REJECTED"
}

// ============================================================================
// ESTADO DE LA APLICACIÓN
// ============================================================================

#[derive(Clone)]
struct AppState {
    redis_client: Arc<RwLock<redis::aio::MultiplexedConnection>>,
}

// ============================================================================
// MAIN
// ============================================================================

#[tokio::main]
async fn main() {
    // Inicializar Redis
    let redis_url = std::env::var("REDIS_URL").unwrap_or_else(|_| "redis://127.0.0.1:6379".to_string());
    let redis_client = redis::Client::open(redis_url.clone()).expect("Failed to create Redis client");
    let redis_conn = redis_client
        .get_multiplexed_async_connection()
        .await
        .expect("Failed to connect to Redis");

    let app_state = AppState {
        redis_client: Arc::new(RwLock::new(redis_conn)),
    };

    println!("[INFO] Rust Engine iniciado");
    println!("[INFO] Redis conectado: {}", redis_url);

    // Crear el router
    let app = Router::new()
        .route("/health", get(health_check))
        .route("/solve", post(solve))
        .route("/score", post(score))
        .route("/score-batch", post(score_batch))
        .with_state(app_state);

    // Iniciar el servidor
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000")
        .await
        .unwrap();
    println!("[INFO] Servidor escuchando en 0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}

// ============================================================================
// ENDPOINTS
// ============================================================================

async fn health_check() -> (StatusCode, Json<serde_json::Value>) {
    (
        StatusCode::OK,
        Json(serde_json::json!({
            "status": "healthy",
            "service": "rust-engine",
            "version": "1.0.0"
        })),
    )
}

#[derive(Deserialize, Debug)]
struct SolveRequest {
    routes: Vec<ArbitrageRoute>,
    constraints: Option<SolveConstraints>,
}

#[derive(Deserialize, Debug)]
struct SolveConstraints {
    max_routes: Option<usize>,
    min_roi: Option<f64>,
    max_latency: Option<f64>,
}

#[derive(Serialize, Debug)]
struct SolveResponse {
    scored_routes: Vec<ScoredRoute>,
    total_routes: usize,
    status: String,
}

async fn solve(
    State(state): State<AppState>,
    Json(payload): Json<SolveRequest>,
) -> (StatusCode, Json<SolveResponse>) {
    println!("[INFO] Received solve request with {} routes", payload.routes.len());

    // Scorear todas las rutas
    let mut scored_routes: Vec<ScoredRoute> = payload
        .routes
        .into_iter()
        .map(|route| calculate_route_score(route))
        .collect();

    // Aplicar constraints
    if let Some(constraints) = payload.constraints {
        if let Some(min_roi) = constraints.min_roi {
            scored_routes.retain(|r| r.route.roi_net_percent >= min_roi);
        }
        if let Some(max_latency) = constraints.max_latency {
            scored_routes.retain(|r| r.route.latency_ms <= max_latency);
        }
        if let Some(max_routes) = constraints.max_routes {
            scored_routes.sort_by(|a, b| {
                b.weighted_score
                    .partial_cmp(&a.weighted_score)
                    .unwrap_or(std::cmp::Ordering::Equal)
            });
            scored_routes.truncate(max_routes);
        }
    }

    // Guardar en Redis
    let total_routes = scored_routes.len();
    if let Err(e) = save_scored_routes_to_redis(&state, &scored_routes).await {
        eprintln!("[ERROR] Failed to save scored routes to Redis: {}", e);
    }

    let response = SolveResponse {
        scored_routes,
        total_routes,
        status: "success".to_string(),
    };

    (StatusCode::OK, Json(response))
}

#[derive(Deserialize, Debug)]
struct ScoreRequest {
    route: ArbitrageRoute,
}

#[derive(Serialize, Debug)]
struct ScoreResponse {
    scored_route: ScoredRoute,
    status: String,
}

async fn score(Json(payload): Json<ScoreRequest>) -> (StatusCode, Json<ScoreResponse>) {
    println!("[INFO] Received score request for route: {}", payload.route.route_id);

    let scored_route = calculate_route_score(payload.route);

    let response = ScoreResponse {
        scored_route,
        status: "success".to_string(),
    };

    (StatusCode::OK, Json(response))
}

#[derive(Deserialize, Debug)]
struct ScoreBatchRequest {
    routes: Vec<ArbitrageRoute>,
}

#[derive(Serialize, Debug)]
struct ScoreBatchResponse {
    scored_routes: Vec<ScoredRoute>,
    total_routes: usize,
    status: String,
}

async fn score_batch(
    State(state): State<AppState>,
    Json(payload): Json<ScoreBatchRequest>,
) -> (StatusCode, Json<ScoreBatchResponse>) {
    println!("[INFO] Received score-batch request with {} routes", payload.routes.len());

    let scored_routes: Vec<ScoredRoute> = payload
        .routes
        .into_iter()
        .map(|route| calculate_route_score(route))
        .collect();

    let total_routes = scored_routes.len();

    // Guardar en Redis
    if let Err(e) = save_scored_routes_to_redis(&state, &scored_routes).await {
        eprintln!("[ERROR] Failed to save scored routes to Redis: {}", e);
    }

    let response = ScoreBatchResponse {
        scored_routes,
        total_routes,
        status: "success".to_string(),
    };

    (StatusCode::OK, Json(response))
}

// ============================================================================
// LÓGICA DE SCORING
// ============================================================================

fn calculate_route_score(route: ArbitrageRoute) -> ScoredRoute {
    // 1. Calcular Sharpe Ratio
    let sharpe_ratio = calculate_sharpe_ratio(
        route.roi_net_percent,
        route.risk_free_rate,
        route.historical_volatility,
    );

    // 2. Calcular dG/dL (derivada ganancia/latencia)
    let dg_dl = calculate_dg_dl(route.roi_net_percent, route.latency_ms);

    // 3. Calcular weighted score
    let weighted_score = calculate_weighted_score(
        sharpe_ratio,
        dg_dl,
        route.fill_probability,
        route.tvl_min,
        route.gap_percent,
    );

    // 4. Determinar prioridad
    let priority = determine_priority(weighted_score);

    // 5. Determinar estado
    let status = determine_status(&route, weighted_score);

    ScoredRoute {
        route,
        sharpe_ratio,
        dg_dl,
        weighted_score,
        priority,
        status,
    }
}

/// Calcula el Sharpe Ratio: (ROI - Risk Free Rate) / Volatility
fn calculate_sharpe_ratio(roi: f64, risk_free_rate: f64, volatility: f64) -> f64 {
    if volatility == 0.0 {
        return 0.0;
    }
    (roi - risk_free_rate) / volatility
}

/// Calcula dG/dL: Derivada de ganancia sobre latencia
/// Aproximación: dG/dL ≈ ROI / Latency
fn calculate_dg_dl(roi: f64, latency_ms: f64) -> f64 {
    if latency_ms == 0.0 {
        return 0.0;
    }
    roi / latency_ms
}

/// Calcula el score ponderado final
/// Fórmula: weighted_score = w1*sharpe + w2*dg_dl + w3*fill_prob + w4*log(tvl) + w5*gap
fn calculate_weighted_score(
    sharpe: f64,
    dg_dl: f64,
    fill_prob: f64,
    tvl: f64,
    gap: f64,
) -> f64 {
    // Pesos (ajustables según preferencias)
    const W_SHARPE: f64 = 0.25;
    const W_DG_DL: f64 = 0.30;
    const W_FILL_PROB: f64 = 0.20;
    const W_TVL: f64 = 0.15;
    const W_GAP: f64 = 0.10;

    // Normalizar TVL con logaritmo
    let tvl_normalized = if tvl > 0.0 { (tvl.ln() / 20.0).min(1.0) } else { 0.0 };

    // Normalizar Sharpe (asumiendo rango típico de -5 a 5)
    let sharpe_normalized = ((sharpe + 5.0) / 10.0).clamp(0.0, 1.0);

    // Normalizar dG/dL (asumiendo rango típico de 0 a 0.01)
    let dg_dl_normalized = (dg_dl * 100.0).clamp(0.0, 1.0);

    // fill_prob ya está normalizado (0-1)
    // gap ya está normalizado (0-100, convertir a 0-1)
    let gap_normalized = (gap / 100.0).clamp(0.0, 1.0);

    W_SHARPE * sharpe_normalized
        + W_DG_DL * dg_dl_normalized
        + W_FILL_PROB * fill_prob
        + W_TVL * tvl_normalized
        + W_GAP * gap_normalized
}

/// Determina la prioridad basada en el weighted score
fn determine_priority(score: f64) -> String {
    if score >= 0.7 {
        "ALTA".to_string()
    } else if score >= 0.4 {
        "MEDIA".to_string()
    } else {
        "BAJA".to_string()
    }
}

/// Determina el estado de la ruta
fn determine_status(route: &ArbitrageRoute, score: f64) -> String {
    // Rechazar rutas con ROI muy bajo o latencia muy alta
    if route.roi_net_percent < 0.1 || route.latency_ms > 5000.0 {
        return "REJECTED".to_string();
    }

    // Rutas con score alto están listas
    if score >= 0.5 {
        "READY".to_string()
    } else {
        "PENDING".to_string()
    }
}

// ============================================================================
// INTEGRACIÓN CON REDIS
// ============================================================================

async fn save_scored_routes_to_redis(
    state: &AppState,
    scored_routes: &[ScoredRoute],
) -> Result<(), Box<dyn std::error::Error>> {
    let mut conn = state.redis_client.write().await;

    // Guardar cada ruta scoreada en Redis
    for route in scored_routes {
        let key = format!("arbitrage:routes:scored:{}", route.route.route_id);
        let value = serde_json::to_string(route)?;
        let _: () = conn.set_ex(&key, value, 3600).await?; // TTL: 1 hora
    }

    // Guardar lista de route_ids en un set ordenado por weighted_score
    let _: () = conn.del("arbitrage:routes:scored:sorted").await?;
    for route in scored_routes {
        let _: () = conn
            .zadd(
                "arbitrage:routes:scored:sorted",
                &route.route.route_id,
                route.weighted_score,
            )
            .await?;
    }

    println!("[INFO] Saved {} scored routes to Redis", scored_routes.len());
    Ok(())
}

