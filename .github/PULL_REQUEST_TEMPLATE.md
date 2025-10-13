## PR: Deploy / Ops – MANU

**Objetivo:** _Describe brevemente el cambio_

### Checklist (MANU debe marcar todo)
- [ ] `SCRIPTS/validate-fly.mjs` OK
- [ ] `SCRIPTS/validate-tsconfig.mjs` OK
- [ ] `SCRIPTS/validate-index-listen.mjs` OK
- [ ] `SCRIPTS/scan-dead-paths.mjs` 0 críticos
- [ ] Build `services/api-server` OK
- [ ] Deploy Fly.io OK
- [ ] `/health` = `{"status":"ok"}`
- [ ] Documentado `BACKEND_URL`

### Evidencia
- Logs CI: 
- URL: 

### Notas
- _Riesgos, rollbacks, etc._
