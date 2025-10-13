# MANU_FLY_OPS_SUITE_2

Paquete de **operaciones autónomas** para MANUS (MANU.IA) con:
- CI/CD para Fly.io
- Guardias de repo (estructura, paths, escucha del servidor, tsconfig, package scripts)
- Plantillas de PR e Issues con *checklist* embebido
- Scripts de verificación y saneamiento
- `fly.toml` de referencia **válido** (fix a error `json: cannot unmarshal object into Go struct field Config.app of type string`)

> **Objetivo**: que MANU pueda **desplegar y operar** el backend `ARBITRAGEXPLUS-IIII` sin intervención humana, fallando rápido con mensajes claros cuando algo apunte a rutas inexistentes o configuraciones inválidas.
