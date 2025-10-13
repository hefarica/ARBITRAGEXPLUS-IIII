# MANU Fly CI/CD Patch

**Usa dos workflows:**
- `MANU Pipeline (sanity → build → deploy)` → despliega automáticamente en cada push a `main`.
- `MANU Fly Ops (guard / optional deploy)` → para validaciones manuales y deploy opcional con `Run workflow`.

## Variables a ajustar
- `env.FLY_APP` → nombre exacto de tu app en Fly.io.
- `env.API_PATH` → ruta real del servicio API (por defecto `services/api-server`).

## Requisitos
- Secret `FLY_API_TOKEN` en GitHub (Settings → Secrets → Actions).
- Repo Settings → Actions → **Workflow permissions** = Read and write.

## DoD
- Pipelines en verde.
- `https://<FLY_APP>.fly.dev/health` responde `{"status":"ok"}`.
