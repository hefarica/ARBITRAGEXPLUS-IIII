# PR de ejemplo – Despliegue Fly.io + Sanity

## Resumen
Se añade `fly.toml` en raíz, se actualiza `services/api-server` con scripts de build/start y se agregan verificadores en `SCRIPTS/`.

## Cambios
- `fly.toml` (raíz)
- `services/api-server/package.json` (scripts)
- `services/api-server/src/index.ts` (`/` y `/health`)
- `.github/workflows/manu-fly-ops.yml`

## Checklist
- [x] verify-structure
- [x] check_fly_config
- [x] validate-tsconfig
- [x] validate-package-scripts
- [x] validate-index-listen
- [x] scan-dead-paths
