# CHECKLIST MASTER – MANU Fly Ops

**Cuándo ejecutar**: en *cada* `push` a `main`, en *cada* PR y antes de *cada* despliegue manual.

## 0) Pre-flight
- [ ] `fly.toml` válido (campo `app` es **string**, `internal_port` definido, `primary_region` presente).
- [ ] `services/api-server/src/server.ts` o `index.ts` hace `listen` en `0.0.0.0:3000`.
- [ ] `package.json` con scripts:
  - [ ] `"build": "tsc --build"`
  - [ ] `"start": "node services/api-server/dist/index.js"` (o ruta equivalente compilada)
- [ ] `services/api-server/tsconfig.json` con `"outDir": "./dist"` y `"rootDir": "./src"`.
- [ ] No hay imports a rutas muertas.

## 1) CI – sanity
- [ ] `node -v` OK / `pnpm -v` (si aplica)
- [ ] `SCRIPTS/validate-fly.mjs` sin errores
- [ ] `SCRIPTS/validate-tsconfig.mjs` OK
- [ ] `SCRIPTS/validate-index-listen.mjs` OK
- [ ] `SCRIPTS/scan-dead-paths.mjs` reporta 0 críticos

## 2) Build
- [ ] `npm ci`/`npm i` en raíz
- [ ] `npm run build` compila `services/api-server` → `dist/` existe
- [ ] Artefactos listos

## 3) Deploy Fly.io
- [ ] `FLY_API_TOKEN` presente en GitHub Secrets
- [ ] `flyctl deploy -c fly.toml --remote-only --strategy immediate`
- [ ] Healthcheck: `https://$APP.fly.dev/health` devuelve `{"status":"ok"}`

## 4) Post-deploy
- [ ] Registra `BACKEND_URL` en `IMPLEMENTATION_CHECKLIST.md`
- [ ] Cierra PR con DoD cumplido
