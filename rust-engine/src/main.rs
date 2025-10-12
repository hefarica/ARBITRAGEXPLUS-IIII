use anyhow::Result;
use rand::Rng;
use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use serde_json::json;
use statrs::statistics::Statistics;
use tokio::{time::{sleep, Duration}};

#[derive(Debug, Serialize, Deserialize)]
struct Route {
    rutaId: String,
    path: String,
    hops: u32,
    sharpe: f64,
    dgdl: f64,
    liquidity: f64,
    estado: String,
    prioridad: u32
}

#[tokio::main]
async fn main() -> Result<()> {
    let client = redis::Client::open(std::env::var("REDIS_URL").unwrap_or("redis://127.0.0.1/".into()))?;
    let mut con = client.get_async_connection().await?;

    loop {
        // Simulación: generar 5 rutas con puntajes y publicar
        let mut routes: Vec<Route> = vec![];
        for i in 1..=5 {
            let sharpe = rand::thread_rng().gen_range(1.0..15.0);
            let dgdl = rand::thread_rng().gen_range(0.01..0.08);
            let liq = rand::thread_rng().gen_range(1e8..2e9);
            let score = sharpe * 10.0 + dgdl * 100.0 + (liq/1e9)*5.0;
            let estado = if score > 120.0 { "ARMED" } else { "COOLDOWN" }.to_string();
            routes.push(Route {
                rutaId: format!("R{:02}", i),
                path: "CHAIN:ASSET → CHAIN:ASSET → CHAIN:ASSET".into(),
                hops: 2,
                sharpe, dgdl, liquidity: liq,
                estado,
                prioridad: i
            });
        }
        let payload = serde_json::to_string(&routes)?;
        let _: () = con.set("axp:routes", payload).await?;
        let alerts = json!([{"id":"a1","severity":"INFO","message":"heartbeat","ts":chrono::Utc::now().to_rfc3339() }]);
        let _: () = con.set("axp:alerts", alerts.to_string()).await?;
        sleep(Duration::from_secs(10)).await;
    }
}
