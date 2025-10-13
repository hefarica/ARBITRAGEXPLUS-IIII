# MANU Import Fix Suite

**Objetivo:** desbloquear errores de imports en TypeScript (rutas `.js`, módulos ausentes) y habilitar CI/CD a Fly.io.

## Contenido
- `.github/workflows/manu-pipeline.yml` → CI/CD con **guardas**, **codemod**, **stubs**, **build**, **deploy**, **healthcheck**.
- `.github/workflows/manu-fly-ops.yml` → ejecución manual.
- `SCRIPTS/manu-codemod-fix-ts-imports.mjs` → reescribe imports `.js` → (sin extensión).
- `SCRIPTS/manu-create-missing-stubs.mjs` → crea módulos stub para rutas ausentes.

## Uso
1. Copia todo esto en la raíz del repo.
2. Ajusta en los workflows: `FLY_APP`, `API_PATH`, `HEALTH_PATH` si aplica.
3. Añade el secreto `FLY_API_TOKEN` en GitHub.
4. Haz push a `main` o ejecuta el workflow manual.
