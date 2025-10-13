---
name: "🛠️ Tarea Operativa MANU"
about: "Despliegue, configuración o validación operativa"
title: "[OPERACIONAL] <descripción específica>"
labels: ["operational", "deploy", "validation", "manu"]
assignees: "hefarica"
---

## 🎯 Objetivo Operativo
<!-- Describe claramente qué se necesita lograr -->

## 📋 Contexto Técnico
- **Servicio Afectado:** [api-server/frontend/infraestructura]
- **Ambiente:** [producción/desarrollo/staging]
- **Urgencia:** [crítica/alta/media/baja]

## ✅ CHECKLIST OPERATIVO OBLIGATORIO

### 🔍 Validaciones Previas
- [ ] `git status` limpio (sin cambios pendientes)
- [ ] `git checkout main && git pull --ff-only`
- [ ] `node scripts/verify-structure.js` - ✅
- [ ] `node scripts/check_fly_config.js` - ✅
- [ ] `node scripts/scan-dead-paths.js` - ✅

### 🛠️ Implementación
- [ ] Análisis completo del requerimiento
- [ ] Implementación de cambios
- [ ] Validación local de cambios
- [ ] Commit con mensaje explicativo
- [ ] Push a branch feature/

### 🚀 Despliegue y Validación
- [ ] CI/CD pipeline ejecutado
- [ ] Sanity check pasado
- [ ] Build exitoso
- [ ] Deploy completado
- [ ] Health check producción validado

### 📝 Documentación
- [ ] Cambios documentados en PR
- [ ] Checklist de PR completado
- [ ] Notificación a stakeholders

## 🎯 Criterios de Aceptación
- [ ] Funcionalidad validada en producción
- [ ] Health check respondiendo 200
- [ ] Sin regresiones identificadas
- [ ] Logs de aplicación limpios

## 🔒 Cierre Exclusivo MANU
```markdown
APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.
```
