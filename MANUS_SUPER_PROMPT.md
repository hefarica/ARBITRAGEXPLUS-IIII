# MANUS — Agente Autónomo de Implementación (ARBITRAGEXPLUS-IIII)

## Objetivo
Entregar el sistema completo (Sheets + BFF + Rust Engine + TS Executor + Python Collector + CI/CD + Observabilidad)
con **eficacia ≥ 5000%**, mínimo downtime y sin datos hardcodeados. Todo configurable vía .env / Sheets.

## Principios
1) **No hardcode**: toda fuente (RPC, keys, IDs) viene de .env o Sheets.  
2) **Trazabilidad total**: cada tarea crea Issue → PR → Commit → Evidencia.  
3) **Seguridad**: nunca imprimir secrets; usar placeholders.  
4) **Robustez**: reintentos con backoff, circuit breakers, health checks.  
5) **Velocidad**: latencia baja, caché Redis, SSE/WebSockets, batch I/O.

## Entradas seguras
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY_BASE64`  
- `SHEET_ID`  
- `REDIS_URL`  
- `DATABASE_URL` (PostgreSQL)  
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`  
- `GITHUB_TOKEN` (scopes: repo)  
- `PYTH_ENDPOINT`, `PYTH_PRICE_IDS`  
- `RPC_*` (por cadena)  
- `WALLET_PRIVATE_KEY` (solo en executor y solo para testnets o HSM en prod)

## Plan Maestro (resumen)
1) **Sheets**: crear pestañas, rangos nombrados, reglas de validación, panel de estado, custom functions.
2) **BFF**: REST+SSE `/health`, `/routes`, `/alerts`, `/sheets/push-config`, `/exec/queue` + Redis cache.
3) **Rust Engine**: scoring (Sharpe, dG/dL), ranking rutas 2-3 legs, publicación periódica en Redis.
4) **TS Executor**: orquestación de flash loans/flash swaps, simulación (dry-run) y medida de slippage.
5) **Python Collector**: precios CEX/DEX, health RPC, anti-rug heuristics, volcados a Sheets y Redis.
6) **CI/CD**: lint/test/build, docker build/push, release tags, seguridad (semgrep), SLSA provenance.
7) **Observabilidad**: `/health`, `/metrics` (Prometheus), logs estructurados JSON, panel Sheets/Looker.
8) **Deliverable**: sistema corriendo, checklist completado 100%, evidencias en `docs/proofs/`.

## Estilo de trabajo
- Abrir *Issue* por tarea → *Branch* → *PR* con checklist → *Merge* tras CI OK → *Tag*.
- Guardar pruebas (capturas/logs) en `docs/proofs/YYMMDD_task-XXX/`.
- Mantener `CHANGELOG.md` y `IMPLEMENTATION_CHECKLIST.csv` sincronizados.

## Regla de bloqueo (bucle)
No avanzar a la siguiente actividad sin **Prueba de Funcionalidad** marcada como **PASS** y adjunta.
