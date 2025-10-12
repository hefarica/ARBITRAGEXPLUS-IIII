# MANUS — SUPER PROMPT DE DESPLIEGUE (Render.com, costo $0)
**Versión:** v1 • **Fecha:** 2025-10-12T10:51:19.826739Z

Tu objetivo: dejar en producción _ambos_ repos desde GitHub, a costo 0, usando Render.com:
- Backend: `ARBITRAGEXPLUS-IIII` (Web Service + PostgreSQL gratis)
- Frontend: `alpha-flux-terminal` (Static Site)
- Autodeploy por cada `git push`
- Conexión FE→BE vía `REACT_APP_API_URL` y CORS seguro

## Reglas
1) Nada de credenciales hardcodeadas. Usa variables de entorno ONLY.
2) Implementa healthchecks, CORS restrictivo, y logs.
3) No avances al siguiente paso si el anterior no pasa validaciones.
4) Reporta evidencia en `docs/deploy-proof/` (capturas, logs, URLs).
5) Si detectas faltantes en el repo, genera PRs con los cambios mínimos y reversibles.

## Plan de alto nivel (resumen)
1. Verificar backend: `process.env.PORT`, endpoint `/health`, CORS, `package.json` scripts, Node 18/20.
2. Verificar frontend: build script, uso de `REACT_APP_API_URL`.
3. Agregar `render/render.yaml` a cada repo (o mono-repo infra) según este paquete.
4. Crear servicios en Render con Deploy from GitHub + Blueprint (si aplica).
5. Configurar variables de entorno y DB (PostgreSQL free).
6. Probar despliegos, CORS, conectividad FE→BE.
7. Activar autodeploy y ramas protegidas.
8. Registrar checklist y evidencias.

## Datos dinámicos (completar en tiempo de ejecución)
- BACKEND_REPO: https://github.com/hefarica/ARBITRAGEXPLUS-IIII
- FRONTEND_REPO: https://github.com/hefarica/alpha-flux-terminal
- BACKEND_URL_PROD: (capturar tras deploy)
- FRONTEND_URL_PROD: (capturar tras deploy)
- RENDER_TEAM: (si aplica)
- SHEET_ID: (si aplica para features)
- DATABASE_URL: (Render la provee)

## Tareas operativas (macro)
- Ejecuta `/scripts/preflight.sh` sobre cada repo (local o CI) y corrige hallazgos.
- Inserta snippets: CORS, `process.env.PORT`, health endpoint.
- Genera PRs minimalistas (uno por repo).
- Empuja `render.yaml` y activa “Autodeploy” en Render.
- Documenta resultados y deja todo reproducible.
