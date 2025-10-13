# PR: {TITLE}

## 🧭 Resumen
- **Qué cambia:** Describa brevemente el cambio.
- **Por qué:** Motivo/objetivo del cambio.
- **Impacto:** Código, infraestructura y datos afectados.

## 🔗 Apps Fly.io afectadas
- [ ] Tokyo (`${{ secrets.FLY_APP_TYO }}`)
- [ ] Frankfurt (`${{ secrets.FLY_APP_FRA }}`)
- [ ] Load balancer (`${{ secrets.FLY_APP_LB }}`)

## ✅ Checklist (obligatorio)
- [ ] `node SCRIPTS/verify-structure.js` sin errores
- [ ] `node SCRIPTS/check_fly_config.js` OK (app + internal_port)
- [ ] `node SCRIPTS/validate-tsconfig.js` OK (rootDir/outDir)
- [ ] `node SCRIPTS/validate-package-scripts.js` OK (build/start)
- [ ] `node SCRIPTS/validate-index-listen.js` OK (0.0.0.0:3000)
- [ ] `node SCRIPTS/scan-dead-paths.js` sin rutas/exports rotos
- [ ] Reviso `changed-files.txt` para confirmar el alcance del PR
- [ ] Agregué/actualicé pruebas o smoke tests si aplica
- [ ] Planeado rollback en `docs/RELEASE_CHECKLIST.md`

## 🛡️ Riesgo y mitigación
- Nivel de riesgo: ☐ Bajo ☐ Medio ☐ Alto  
- Plan de rollback: Describa pasos (tag previo, fly scale, etc.).
- Ventanas de mantenimiento: Indique si aplica.

## 🧪 Evidencia
- Logs CI/CD: Enlace al workflow verde
- `/health`: Captura/resultado 200 OK post-deploy
- Otros: Screens, métricas, etc.

> MANU debe rehusarse a marcar “TERMINADO” si cualquier checkbox requerido falla.
