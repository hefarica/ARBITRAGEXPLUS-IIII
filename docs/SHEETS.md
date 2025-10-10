# Sheets Schema (Key Columns — Sheet 5: Matemática Estratégica)

Mandatory columns to be *written* by services (and read by UI):
- `RouteID`
- `ChainId`
- `BaseSymbol`
- `QuoteSymbol`
- `DexId` (string identifier of venue)
- `PoolType` (v2|v3|balancer|kyber|dodo|curve|maker)
- `PoolLocator` (opaque string the executor understands, e.g., factory+fee or pair locator)
- `ThresholdBps` (from Sheets config)
- `MidDex` (latest mid price, numeric)
- `PythRef` (off-chain reference used in trigger)
- `SpreadBps` (MidDex vs PythRef or vs reference leg)
- `Sigma` (vol proxy)
- `SharpeProxy`
- `dGdL` (gain/latency derivative)
- `Eligible` (TRUE/FALSE)
- `VariableBinaria` (solver result)
- `Prioridad` (rank)
- `LastUpdatedAt` (ISO8601)
