# ALERTAS – MANU Fly Ops

**Fallo crítico (rompe el deploy):**
- `fly.toml` inválido/ausente
- Falta script `start` en package.json
- Servidor no escucha `0.0.0.0:3000`
- `/health` != 200 OK

**Acción automática:**
- Reporte de cambios `SCRIPTS/changed-files.js`
- Sugerencia de parche y archivo afectado
