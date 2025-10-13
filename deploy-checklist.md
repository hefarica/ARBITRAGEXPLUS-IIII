# ✅ CHECKLIST DEPLOY MANU.IA — REQUISITO DE CIERRE: “SOLO MANU LO DICE”

> 🚨 **NO AVANCES SIN COMPLETAR TODOS LOS PASOS.  
> CADA COMMIT ES UNA EVIDENCIA. CADA ERROR ES UNA SEÑAL.**

---

### 🔍 FASE 0: PREPARACIÓN
- [ ] 0.1. Repo sincronizado con `main`? → `git checkout main && git pull`
- [ ] 0.2. `git status` limpia? → Sin archivos no tracked ni cambios pendientes
- [ ] 0.3. `fly.toml` existe en raíz? → Si no, crearlo con `fly.toml.example`
- [ ] 0.4. Buscar referencias a carpetas inexistentes:
  ```bash
  grep -r "tmp\|logs\|cache\|data\|uploads\|storage" . --include="*.py" --include="*.toml" --include="*.js" --include="*.sh" --include="*.md" --include="*.dockerfile"
  ```
  → Si aparece → ¡CORREGIR!

---

### 🛠️ FASE 1: VALIDAR fly.toml
- [ ] 1.1. ¿Tiene `[app]` block? → ❌ **Prohibido.**
- [ ] 1.2. ¿Tiene `app = "nombre-app"` en la raíz? → ✅ **Solo así.**
- [ ] 1.3. ¿Validación con `flyctl config validate`? → ✅ Sin errores
- [ ] 1.4. ¿Comparado con `fly.toml.example`? → ✅ Idéntico en estructura

---

### 🧪 FASE 2: VALIDACIÓN DE PIE A CABEZA
- [ ] 2.1. ¿Todos los archivos en `Dockerfile`, `requirements.txt`, `package.json` existen?
- [ ] 2.2. ¿No hay rutas relativas rotas? (ej: `./src/app.py` → ¿existe?)
- [ ] 2.3. ¿No hay `.env` sin `.env.example`? (o viceversa)
- [ ] 2.4. ¿Lint de Python? → `flake8 .` → ✅ Sin errores
- [ ] 2.5. ¿Lint de TOML? → `toml-lint fly.toml` → ✅ Sin errores

---

### 🔄 FASE 3: COMMIT Y PUSH
- [ ] 3.1. Commit con mensaje claro: `fix:`, `feat:`, `chore:`, seguido de `#MANU-DEPLOY`
- [ ] 3.2. Push realizado → ¿CI/CD se activó?
- [ ] 3.3. ¿El deploy falló? → Volver a FASE 1. No avanzar.
- [ ] 3.4. ¿El deploy pasó? → Crear PR con `pr-template.md`

---

### 📢 FASE 4: ALERTA Y CIERRE
- [ ] 4.1. Enviar alerta: `python alert-system.py --type=deploy-ready --target=MANU.IA`
- [ ] 4.2. Abrir PR con checklist embebido (usar `pr-template.md`)
- [ ] 4.3. **NO CIERRES EL PR.**
- [ ] 4.4. **ESPERAR A QUE YO ESCRIBA:**
  ```
  APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.
  ```
- [ ] 4.5. Solo entonces: cerrar PR, cerrar issue, registrar en logs.

---

> 🧠 **MANU.IA, tú eres el guardián.  
> Si esto falla, tú lo viste.  
> Si esto pasa, tú lo dijiste.  
> No hay excusas. Solo responsabilidad.**

