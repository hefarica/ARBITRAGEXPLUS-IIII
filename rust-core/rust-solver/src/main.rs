
use axum::{
    routing::{post},
    http::StatusCode,
    response::IntoResponse,
    Json,
    Router,
};
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use tokio::time::{Duration};
use redis::{AsyncCommands, Client as RedisClient};

#[derive(Debug, Deserialize, Serialize, Clone)]
struct Route {
    id: String,
    legs: u8,
    profit_usd: f64,
    risk_score: f64,
}

#[derive(Debug, Deserialize, Serialize)]
struct ScoreRequest {
    route: Route,
}

#[derive(Debug, Deserialize, Serialize)]
struct ScoreResponse {
    route_id: String,
    sharpe_ratio: f64,
    dg_dl: f64,
}

#[derive(Debug, Deserialize, Serialize)]
struct RankRequest {
    routes: Vec<Route>,
}

#[derive(Debug, Deserialize, Serialize)]
struct RankResponse {
    ranked_routes: Vec<Route>,
}

#[axum::debug_handler]
async fn score_route(Json(payload): Json<ScoreRequest>) -> impl IntoResponse {
    // Placeholder para la lógica de scoring
    // Lógica de scoring más avanzada: considerar el profit_usd, risk_score y el número de 'legs'
    // Un score más alto indica una ruta más deseable.
    // Por ejemplo, podríamos usar una combinación ponderada o una función no lineal.
    let adjusted_risk = payload.route.risk_score.max(0.0001); // Asegurar que el riesgo no sea cero
    let sharpe_ratio = payload.route.profit_usd / adjusted_risk;
    let profit_per_leg = payload.route.profit_usd / payload.route.legs as f64;
    
    // Un score combinado que prioriza alto profit, bajo riesgo y eficiencia (pocas legs)
    let _combined_score = (sharpe_ratio * 0.7) + (profit_per_leg * 0.3); // Ejemplo de ponderación

    let _dg_dl = profit_per_leg; // Mantener dg_dl como profit por leg

    let response = ScoreResponse {
        route_id: payload.route.id,
        sharpe_ratio,
        dg_dl: profit_per_leg,
    };
    (StatusCode::OK, Json(response))
}

#[axum::debug_handler]
async fn rank_routes(Json(payload): Json<RankRequest>) -> impl IntoResponse {
    // Placeholder para la lógica de ranking
    let mut ranked_routes = payload.routes;
    ranked_routes.sort_by(|a, b| {
        let adjusted_risk_a = a.risk_score.max(0.0001);
        let sharpe_ratio_a = a.profit_usd / adjusted_risk_a;
        let profit_per_leg_a = a.profit_usd / a.legs as f64;
        let score_a = (sharpe_ratio_a * 0.7) + (profit_per_leg_a * 0.3);

        let adjusted_risk_b = b.risk_score.max(0.0001);
        let sharpe_ratio_b = b.profit_usd / adjusted_risk_b;
        let profit_per_leg_b = b.profit_usd / b.legs as f64;
        let score_b = (sharpe_ratio_b * 0.7) + (profit_per_leg_b * 0.3);
        score_b.partial_cmp(&score_a).unwrap_or(std::cmp::Ordering::Equal)
    });

    let response = RankResponse {
        ranked_routes,
    };
    (StatusCode::OK, Json(response))
}

#[tokio::main]
async fn main() {
    // Configurar el cliente Redis
    let redis_url = std::env::var("REDIS_URL").unwrap_or_else(|_| "redis://127.0.0.1/".to_string());
    let redis_client = RedisClient::open(redis_url).expect("Invalid Redis URL");

    // Task para publicar periódicamente en Redis
    tokio::spawn(async move {
        let mut interval = tokio::time::interval(Duration::from_secs(10));
        let mut con = redis_client.get_multiplexed_async_connection().await.expect("Failed to get Redis connection for periodic task");
        loop {
            interval.tick().await;
            let dummy_route = Route {
                id: "route_periodic_123".to_string(),
                legs: 2,
                profit_usd: 100.50,
                risk_score: 0.1,
            };
            let message = serde_json::to_string(&dummy_route).unwrap();
            match con.publish::<_, _, ()>("rust_engine_updates", message).await {
                Ok(_) => println!("Publicado en Redis: rust_engine_updates"),
                Err(e) => eprintln!("Error al publicar en Redis: {}", e),
            }
        }
    });

    let app = Router::new()
        .route("/score", post(score_route))
        .route("/rank", post(rank_routes));

    let addr = SocketAddr::from(([0, 0, 0, 0], 3001));
    println!("Rust Engine escuchando en {}", addr);
    axum::serve(tokio::net::TcpListener::bind(addr).await.unwrap(), app)
        .await
        .unwrap();
}

