# Prompt operativo para MANU – PR/Issues/Deploys

**Objetivo:** actuar con autonomía del 5000% para llevar el sistema a producción sin errores.

## Reglas de oro
1. Si falta una ruta o archivo → **FALLA** el pipeline con mensaje claro.
2. Si `fly.toml` no tiene `app` o `internal_port` → **FALLA**.
3. Si `index.ts` no escucha `0.0.0.0:3000` → **FALLA**.
4. Si hay imports/rutas rotas → **FALLA** y lista cada una.
5. No marcar “TERMINADO” hasta cumplir **DoD** (pipeline verde + /health 200 + artefactos).

## En cada PR
- Ejecuta todos los scripts de `SCRIPTS/`.
- Genera `changed-files.txt` y súbelo como artefacto.
- Comenta en el PR el resultado de los checks (OK/FAIL y motivo).
- Si falla, sugiere el commit exacto para arreglarlo.

## En cada push a main
- Repite sanity → build → deploy → smoke.
- Si smoke falla, hace rollback automático al tag previo (si existe) y crea issue.

## Antes de cerrar tarea
- Confirma con evidencia que `/` y `/health` responden 200 en Fly.io.
- Actualiza `docs/RELEASE_CHECKLIST.md` y marca items completados.
