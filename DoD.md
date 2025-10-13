# Definition of Done (DoD)

- [ ] CI verde (sanity, build, deploy).
- [ ] `fly.toml` válido y `app` correcto.
- [ ] `/` responde 200 y `/health` responde `{"status":"ok"}`.
- [ ] `services/api-server` compila a `dist/` sin warnings críticos.
- [ ] No hay rutas muertas detectadas por `scan-dead-paths.mjs`.
- [ ] PR cerrado con checklist marcado y enlace al deployment activo.
