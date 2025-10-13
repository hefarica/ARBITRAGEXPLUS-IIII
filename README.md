# MANU Fly Ops Suite (v3)

Kit operativo para **MANU.IA**: verificación, CI/CD y despliegue en **Fly.io** para el monorepo `ARBITRAGEXPLUS-IIII`.

## Qué hay aquí
- `.github/workflows/manu-fly-ops.yml` — Pipeline CI/CD (sanity → build → deploy → smoke).
- `SCRIPTS/` — Validadores y herramientas de trazabilidad (sin dependencias externas).
- `templates/` — `fly.toml` de referencia (monorepo), load balancer mínimo y Apps Script.
- `MANU_PROMPT.md`, `CHECKLIST_MASTER.md`, `DoD.md`, `ALERTS_POLICY.md`, `RUNBOOK_FLY.md` — Operación y criterios de cierre.
- `LookerStudio_Guide.md` — Mini manual para 11_DASH_EXPORT.

> **Principio:** “No marcar terminado hasta cumplir DoD y smoke tests en Fly.io”.

## Requisitos mínimos
- Repositorio con estructura **monorepo** (api en `services/api-server`).
- En GitHub → Secrets de Actions:
  - `FLY_API_TOKEN` (obligatorio para deploy).
  - `FLY_APP_TYO` (p. ej. `arbitragexplus-iiii`). Opcional: `FLY_APP_FRA`, `FLY_APP_LB`.

## Uso rápido
1. Sube todo este paquete a tu repo (raíz).
2. Ajusta `templates/fly.toml` y cópialo a la raíz como `fly.toml` si no lo tienes.
3. `git add -A && git commit -m "chore: integrate MANU Fly Ops Suite" && git push`.
4. Verifica el workflow **Actions → manu-fly-ops** (sanity debe ser verde).
5. Cuando `deploy-*` sea verde, visita: `https://<FLY_APP_TYO>.fly.dev/health`.
