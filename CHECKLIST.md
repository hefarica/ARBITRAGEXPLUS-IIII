# CHECKLIST – MANU Fly Ops

## Antes de cada commit
- [ ] `services/api-server/src/index.ts` existe.
- [ ] `services/api-server/tsconfig.json` existe.
- [ ] `package.json` (raíz o servicio) tiene scripts:
  - [ ] `"build": "tsc --build"`
  - [ ] `"start": "node services/api-server/dist/index.js"`
- [ ] `fly.toml` en la raíz del repo con claves mínimas:
  - [ ] `app = "<nombre-app>"`
  - [ ] `[http_service]` con `internal_port = 3000`
- [ ] No hay imports a rutas que no existan (MANU lo validará igualmente).

## Antes del deploy
- [ ] `FLY_API_TOKEN` configurado en GitHub Secrets.
- [ ] `FLY_APP_TYO` / `FLY_APP_FRA` / `FLY_APP_LB` definidos (si aplica).
- [ ] Compila sin errores: `npm --prefix services/api-server run build`.

## DoD – Definition of Done
- [ ] Pipeline **verde** (sanity, build, deploy).
- [ ] `/health` devuelve 200 en TYO y FRA (y LB si aplica).
- [ ] `changed-files.txt` subido como artefacto.
- [ ] (Opcional) `/demo/arbitrage` insertó fila en Google Sheets si `SHEETS_WEBHOOK` está presente.
