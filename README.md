# MANU Fly Ops Suite
**Fecha:** 2025-10-13

Este paquete da autonomía total a **MANU.IA** para desplegar y operar el backend en **Fly.io** con CI/CD (GitHub Actions),
sanity checks estrictos, trazabilidad de cambios y plantillas listas (Apps Script y Load Balancer opcional).

## Contenido
- `.github/workflows/manu-fly-ops.yml` – pipeline CI/CD multi-región (TYO/FRA) + LB opcional.
- `SCRIPTS/*.js` – verificaciones automáticas (estructura, fly.toml, tsconfig, index listen, imports huérfanos, diff de cambios).
- `templates/` – `fly.toml`, Apps Script `Code.gs`, LB Fastify, etc.
- `MANU_RUNBOOK.md` – pasos operativos con gates y criterios de cierre (DoD).
- `CHECKLIST.md` – lista de control para cada commit y release.
- `DoD.md` – Definition of Done verificable por MANU.
- `ALERTAS.md` – política de alertas, fallos y recuperación.

## Uso rápido
1. Copiar los archivos a tu monorepo (o mantenerlos en una rama de utilidades).
2. Configurar los **secrets** en GitHub: `FLY_API_TOKEN`, `FLY_APP_TYO`, `FLY_APP_FRA`, `FLY_APP_LB`.
3. Push a `main`. MANU ejecuta sanity → build → deploy → health checks.
4. Ver reportes de cambios en artefactos del pipeline (`changed-files.txt`).

> **Nota**: El pipeline falla si hay rutas inexistentes, `fly.toml` incompleto o build TypeScript roto.
