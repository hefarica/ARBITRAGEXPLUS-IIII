# ALERTAS y Fallos – MANU Fly Ops

**Severidad CRÍTICA (falla pipeline):**
- Estructura inválida: falta `fly.toml`, `index.ts`, `tsconfig.json` o scripts `build/start`.
- `scan-dead-paths` encuentra imports o rutas inexistentes.
- `fly.toml` sin `app` o sin `http_service.internal_port`.
- `/health` ≠ 200 tras el despliegue.

**Severidad ALTA (warning, requiere revisión manual):**
- `index.ts` no contiene `0.0.0.0` o puerto `3000` explícitos.
- `changed-files.txt` vacío o no generado.

**Mensajes estándar (ejemplos):**
- `CRIT: Ruta inexistente referenciada en <file>:<line> → <path>`
- `CRIT: fly.toml incompleto → falta 'app' o 'http_service.internal_port'`
- `CRIT: /health no responde 200 en <app>`
- `WARN: index.ts escucha en host diferente a 0.0.0.0`
