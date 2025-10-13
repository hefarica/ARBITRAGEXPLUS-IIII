# CHECKLIST MASTER – MANU Fly Ops

## A) Preparación de monorepo
- [ ] `services/api-server/src/index.ts` existe.
- [ ] `services/api-server/tsconfig.json` con `"rootDir":"./src"` y `"outDir":"./dist"`.
- [ ] `services/api-server/package.json` con `scripts.build` y `scripts.start`.
- [ ] `fly.toml` en la **raíz** (no en subcarpetas).

## B) Saneamiento (sanity)
- [ ] `SCRIPTS/verify-structure.js` OK.
- [ ] `SCRIPTS/check_fly_config.js` OK.
- [ ] `SCRIPTS/validate-tsconfig.js` OK.
- [ ] `SCRIPTS/validate-package-scripts.js` OK.
- [ ] `SCRIPTS/validate-index-listen.js` OK.
- [ ] `SCRIPTS/scan-dead-paths.js` no encuentra imports rotos.

## C) Build
- [ ] `npm ci` en `services/api-server` ejecutó sin errores.
- [ ] `npm run build` generó `services/api-server/dist/index.js`.

## D) Deploy
- [ ] Secrets definidos: `FLY_API_TOKEN` y `FLY_APP_TYO` (y opcionales FRA/LB).
- [ ] `Deploy Tokyo` exitoso.
- [ ] `Deploy Frankfurt` (si aplica) exitoso.
- [ ] `Deploy Load Balancer` (si aplica) exitoso.

## E) Smoke tests
- [ ] `GET https://<FLY_APP_TYO>.fly.dev/health` = 200.
- [ ] `GET https://<FLY_APP_FRA>.fly.dev/health` = 200 (si aplica).
- [ ] `GET https://<FLY_APP_LB>.fly.dev/` muestra banner (si aplica).

## F) Trazabilidad
- [ ] `changed-files.txt` adjunto en artefactos del pipeline.
- [ ] Mensaje de commit describe el porqué del cambio.

## G) DoD
- [ ] Todos los ítems anteriores marcados.
- [ ] MANU declara: **“DoD alcanzado – release en producción”**.
