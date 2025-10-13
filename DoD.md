# Definition of Done (DoD)

- CI/CD `manu-fly-ops` verde en todos los jobs: sanity, build, deploy, smoke.
- Endpoints `/` y `/health` responden 200 (mínimo en la app principal).
- `changed-files.txt` publicado y accesible como artefacto del pipeline.
- No existen imports rotos ni rutas a carpetas inexistentes.
- `fly.toml` válido en raíz con `app` y `http_service.internal_port` configurados.
- `index.ts` escucha en `0.0.0.0:3000`.
- MANU dejó comentarios claros si se aplicaron correcciones y por qué.
