# Communication & Data Protocol (Off-chain ↔ Sheets ↔ On-chain)

## Sources of Truth
1. **Google Sheets** (Config Center): chains enabled, assets, pools, thresholds (per route), solver choices.
2. **Off-chain services**:
   - `pyth-signal-watcher`: computes spreads vs Pyth ref using DEX price streams (WS/Subgraph).
   - `rust-engine` (optional): multi-route optimization, solver, risk filters.
3. **On-chain (contracts)**: stateless execution + guardrails; all addresses are params.

## Cycle
- Every `FAST_TICK_MS` (~50ms):
  - Read cached thresholds & route set from Sheets loader (in-memory cache refreshes ~5–10s).
  - Stream DEX prices (WS or per-block calls), fetch Pyth reference **off-chain** (free).
  - Compute spreads, slippage risk proxies, dG/dL (derivative), eligibility.
  - If eligible ⇒ emit `Opportunity` to executor service.
- Every `SHEETS_WRITE_INTERVAL_MS` (~10s):
  - `sheets-sync` batchUpdate rows in Sheet 5 with: spread, sigma, Sharpe proxy, dG/dL, VariableBinaria (from solver), Prioridad (rank).

## On-Chain Execution
- Executor contract receives pre-checked params + compact calldata.
- Just-in-time **on-chain** Pyth verify (if required for final guardrail).
- Execute: borrow (flash), swaps, repay, remit profit.
- No embedded addresses: pool/vault/router passed via params.
