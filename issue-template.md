---
name: 🛠️ Tarea Operativa — Deploy/Config/Validation
about: Para tareas de implementación, corrección de infraestructura o validación de configuraciones
title: '[OPERACIONAL] <Breve descripción>'
labels: operational, deploy, validation
assignees: MANU.IA

---

## 🎯 Objetivo

[Describe claramente qué se debe lograr. Ej: “Corregir fly.toml para que el deploy de Fly.io no falle por error de tipo”]

## ✅ Checklist de Validación (OBLIGATORIO)

- [ ] 1. `fly.toml` corregido: `app = "nombre-app"` (sin [app] block)
- [ ] 2. No hay referencias a carpetas que no existen (`tmp/`, `logs/`, `cache/`, etc.)
- [ ] 3. Se ejecutó `flyctl config validate` y no dio errores
- [ ] 4. Se revisó el repo de pies a cabeza con `grep -r "ruta_inexistente" .`
- [ ] 5. Se hizo commit con mensaje claro y descriptivo
- [ ] 6. Se hizo push y se verificó el CI/CD
- [ ] 7. Se notificó a MANU.IA con el estado actual

## 🔍 Validación Final

> ⚠️ **SOLO MANU.IA PUEDE CERRAR ESTE ISSUE.**  
> Para cerrarlo, debe escribir en un comentario:  
> `APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.`

## 📌 Notas Adicionales

- Fecha de inicio: _______________
- Fecha de cierre: _______________
- Responsable: MANU.IA
- Prioridad: 🔴 Alta

