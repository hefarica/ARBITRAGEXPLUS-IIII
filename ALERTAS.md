# ALERTAS y Fallos – MANU Fly Ops

- **FLY_CONFIG_APP_STRING**: El campo `app` en `fly.toml` **debe ser string**. Si aparece el error:
  `json: cannot unmarshal object into Go struct field Config.app of type string` ⇒ Corrige a `app = "arbitragexplus-api"`.
- **DEAD_IMPORTS**: Imports a `*.js` inexistentes desde `src/*.ts`. Solución:
  - Cambiar imports a `.ts` (TypeScript resuelve sin extensión) o
  - Ajustar `paths`/`baseUrl` en `tsconfig.json` y compilar.
- **SERVER_LISTEN**: Si no escucha en `0.0.0.0:3000`, Fly no expondrá el servicio. Ver `validate-index-listen.mjs`.
- **HEALTH_FAIL**: Si `/health` no es 200/`ok`, abortar release y abrir Issue con template *ops_task*.
