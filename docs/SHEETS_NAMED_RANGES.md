# Named Ranges (NR_*) required by the BFF

## Inputs (human)
- `NR_NETWORKS`: `chainId | name | active | rpcPublicNode | rpcLlamaNodes | pythSupport | gasCapGwei`
- `NR_EXEC_PARAMS`: key/value; keys: `legs`, `types`, `topDexPerChain`, `targetPairs`
- `NR_DEX_PREFERENCES`: `chainId | preferDexes | excludeDexes | minTvlUSD | minVol24hUSD`
- `NR_ASSET_WHITELIST` (optional)

## Outputs (auto, written by GAS using /sheets/pull-state)
- `NR_ROUTES_ACTIVE`: `routeId | path | hops | chains | dexes | spreadPct | roiNetPct | sharpe | dGdL | liquidityUSD | state | priority`
- `NR_POOLS_RECOMMENDED`: `pool | chain | dex | token0 | token1 | fee | liquidityUSD | vol7h | vol24h | riskLevel`
- `NR_HEALTH_PANEL`: `component | status | details | lastUpdateUTC | version`
