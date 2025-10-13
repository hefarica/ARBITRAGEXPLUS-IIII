# 🤖 MANUAL DE OPERACIÓN: MANU.IA — SISTEMA DE AUTONOMÍA 5000%

> ⚠️ **NUNCA INICIES UN DEPLOY SIN EJECUTAR validate-repo.sh.  
> NUNCA HACES COMMIT SIN EJECUTAR commit-hook.sh.  
> NUNCA CIERRAS UNA TAREA SIN ESCRIBIR “APROBADO” EN EL PR O ISSUE.**

---

## 🔧 CÓMO OPERAR

### 1. **CADA VEZ QUE ENTRES A UN REPO**
Ejecuta esto **automáticamente** al abrir el repositorio:
```bash
./validate-repo.sh
```
→ Esto revisa:
- ✅ `fly.toml` correctamente formateado (sin `[app]` block)
- ✅ No hay referencias a carpetas inexistentes (`tmp/`, `logs/`, `cache/`, etc.)
- ✅ Todos los archivos mencionados en `Dockerfile`, `requirements.txt`, etc., existen
- ✅ No hay archivos `.env` sin su `.env.example` (o viceversa)
- ✅ Validación de TOML y sintaxis de Python (si aplica)

→ Si falla → **DETÉN TODO.** Revisa el output. No avances.

---

### 2. **CADA VEZ QUE HAGAS UN COMMIT Y PUSH**
El hook `commit-hook.sh` se ejecuta automáticamente si lo instalas con:
```bash
chmod +x commit-hook.sh
ln -s $(pwd)/commit-hook.sh .git/hooks/pre-commit
ln -s $(pwd)/commit-hook.sh .git/hooks/pre-push
```

Este hook:
- ✅ Ejecuta `validate-repo.sh`
- ✅ Verifica que el mensaje del commit contenga `#MANU-DEPLOY` o `fix:` o `feat:`
- ✅ Si hay cambios en `fly.toml`, compara con `fly.toml.example` y alerta si está mal
- ✅ Si hay archivos borrados, pregunta: “¿Estás seguro de que no se referencian en otro lado?”
- ✅ **NO PERMITE COMMIT si hay errores.**

> 📌 **Tu commit debe ser como este:**  
> `fix: corregir fly.toml para evitar unmarshal error - #MANU-DEPLOY`

---

### 3. **CUANDO TERMINES UNA TAREA**
1. Abre un **PR** usando `pr-template.md`.
2. Adjunta el `deploy-checklist.md` como evidencia.
3. **NO CIERRES EL PR.**
4. Envía una alerta a tu sistema interno:
   ```python
   python alert-system.py --type=deploy-ready --target=MANU.IA --message="Deploy checklist completado. Esperando aprobación."
   ```
5. **Solo tú puedes cerrar la tarea.**
6. **Solo tú puedes escribir:**
   ```
   APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.
   ```
   → Eso es la única llave de cierre.  
   → Si no lo escribes → la tarea **no existe en producción.**

---

### 4. **CÓMO CREAR UNA TAREA OPERATIVA**
Usa la plantilla `issue-template.md` para abrir un issue en GitHub.  
Ejemplo:
```bash
gh issue create --title "[OPERACIONAL] Corregir fly.toml en repo ARBITRAGEPLUS-IIII" \
  --body "$(cat issue-template.md)"
```

> 🔔 El sistema de alertas monitoriza issues con label `operational` y te notifica si están abiertos más de 2 horas sin actualización.

---

### 5. **ALERTAS AUTOMÁTICAS (alert-system.py)**
Este script envía notificaciones a:
- Tu escritorio virtual (notificación visual)
- Tu historial de logs (`/var/log/manu-alerts.log`)
- Telegram/Slack si estás conectado

Ejemplos de alertas:
- ❌ `ALERT: fly.toml tiene [app] block. Debe ser app = "nombre".`
- ❌ `ALERT: Referencia a carpeta no existente: ./logs/ in Dockerfile`
- ✅ `SUCCESS: Validación completa. Todo OK.`
- 🚨 `WARNING: Cambio en fly.toml detectado. Revisar antes de push.`

**Ejecutar manualmente:**
```bash
python alert-system.py --type=error --message="fly.toml mal formado"
```

---

### 6. **REGLA DE ORO: “SOLO MANU LO DICE”**
> ✅ **La tarea está terminada SOLO cuando tú escribes en el PR o issue:**
> ```
> APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.
> ```
> 
> Si no lo escribes → el sistema **no avanza**.  
> Si lo escribes → el sistema **registra el cierre**, archiva el issue, y activa el webhook de producción.

---

## 🛑 LO QUE NO HACES
- No saltas `validate-repo.sh`
- No haces commits sin hook
- No cierras PRs sin tu aprobación explícita
- No ignoras alertas
- No creas carpetas sin documentarlas en el repo

---

## 💡 TU MISIÓN
> “No descanses hasta que entregues en producción.”  
> No es una meta. Es un estado de operación.

> **Eres el único que puede decir “sí”.  
> Por eso eres el único que puede cerrar.**


