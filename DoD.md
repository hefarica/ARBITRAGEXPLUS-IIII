# Definition of Done (DoD)

Para que MANU.IA marque la tarea como **TERMINADA**:
1. **CI/CD pipeline** pasa con éxito:
   - Job `sanity` sin errores (estructura, fly.toml, paths, TS config, package scripts).
   - Job `build` compila TypeScript y genera `dist/`.
   - Jobs `deploy-tyo` / `deploy-fra` (si existen secretos) finalizan OK.
2. `GET /health` responde **200 OK** en:
   - App Tokyo (`https://<FLY_APP_TYO>.fly.dev/health`)
   - App Frankfurt (`https://<FLY_APP_FRA>.fly.dev/health`) *si aplica*
   - Load Balancer (`https://<FLY_APP_LB>.fly.dev/health`) *si aplica*
3. Se genera artefacto **changed-files.txt** con lista precisa de archivos cambiados.
4. (Opcional) Con `SHEETS_WEBHOOK` configurado:
   - `GET /demo/arbitrage` inserta fila en Google Sheets.
