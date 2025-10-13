# Runbook – Fly.io

## Despliegue
- Github Actions → `manu-fly-ops` despliega automáticamente si sanity + build pasan.
- Reintenta manualmente desde la pestaña **Actions** si fue intermitente.

## Rollback
1) En GitHub selecciona el commit anterior.
2) `Revert` → `git push`.
3) El pipeline redeploya la versión anterior automáticamente.

## Salud
- `GET https://<APP>.fly.dev/health` debe responder `{"status":"ok"}`.
- Logs en Fly: `fly logs -a <app>` (local) o desde Dashboard.

## Config
- `fly.toml` vive en la **raíz** del repo.
- El servicio es Node/TS en `services/api-server`.
