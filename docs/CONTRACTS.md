# External API Contract

## POST /sheets/push-config
Body: `{ spreadsheetId }`

## GET /sheets/pull-state
Response:
```json
{ "routes": [...], "pools": [...], "health": [...], "version": "..." }
```

## GET /discover/dexes?chains=56,1,42161&top_per_chain=5
## GET /discover/assets?chains=...&per_chain=8
## GET /discover/pools?chains=...&min_liquidity_usd=...

## GET /ops/validate-secrets
→ Lists missing env vars needed for production

Headers returned:
- `x-no-mock`: `"true"` in prod (mocks forbidden)
- `x-data-version`: content lineage/version
