# ALERTAS y Fallos – MANU Fly Ops

## Política
- **Fail Fast**: si algo crítico falta (rutas, fly.toml mal formado, build roto), se aborta el deploy.
- **Mensajes claros**: cada script imprime la causa exacta y ejemplo de solución.
- **No cierres** la tarea hasta que todos los checks y health endpoints estén OK.

## Estados sugeridos
- `ACTIVO` (verde): health 200 y últimas releases OK.
- `EN PAUSA` (amarillo): pipeline pausado o despliegue manual pendiente.
- `ADVERTENCIA` (naranja): warnings (imports huérfanos, paths sospechosos).
- `DETENIDO` (rojo): health 5xx o deploy fallido.
- `POR FAVOR REVISAR` (morado): intervención manual requerida (estructura o fly.toml).

## Recuperación
1. Leer logs del job que falló.
2. Corregir en el repo (no en producción).
3. Commit + push → pipeline vuelve a correr.
